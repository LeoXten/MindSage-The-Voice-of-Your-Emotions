import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faChevronLeft,
  faChevronRight,
  faCalendar,
  faClock,
  faEnvelope,
  faTimes,
  faBell,
  faPlus,
  faTrash,
  faPen
} from '@fortawesome/free-solid-svg-icons'
import './RightPanel.css'

const MS_MIN = 60 * 1000
const MS_HOUR = 60 * MS_MIN
const ALERT_12H = 12 * MS_HOUR
const ALERT_10M = 10 * MS_MIN
const ALERT_NOW_WINDOW = 60 * 1000
const DEFAULT_DURATION_MINUTES = 60
const INITIAL_ALERTS_KEY = 'mindsage_initial_alerts_shown_v2'
const FIRED_ALERTS_KEY = 'mindsage_fired_alerts_v2'

const pad2 = (value) => String(value).padStart(2, '0')

const toDateKey = (date) => {
  const y = date.getFullYear()
  const m = pad2(date.getMonth() + 1)
  const d = pad2(date.getDate())
  return `${y}-${m}-${d}`
}

const parseDateKey = (dateKey) => {
  if (!dateKey) return null
  const [y, m, d] = dateKey.split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}

const startOfDay = (date) => {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

const combineDateTime = (dateObj, timeStr) => {
  const d = new Date(dateObj)
  const [hh = '0', mm = '0'] = String(timeStr || '00:00').split(':')
  d.setHours(Number(hh), Number(mm), 0, 0)
  return d
}

const addMinutes = (date, minutes) => new Date(date.getTime() + minutes * MS_MIN)

const normalizeRecurrence = (recurrence) => {
  const value = String(recurrence || 'one-time').toLowerCase()
  if (value === 'daily' || value === 'weekdays' || value === 'weekends') return value
  return 'one-time'
}

const isWeekendDay = (dateObj) => {
  const day = dateObj.getDay()
  return day === 0 || day === 6
}

const isWeekdayDay = (dateObj) => {
  const day = dateObj.getDay()
  return day === 0 || day === 6 ? false : true 
}

const eventOccursOnDate = (event, dateObj) => {
  if (!event?.date || !dateObj) return false

  const recurrence = normalizeRecurrence(event.recurrence)
  const baseDate = parseDateKey(event.date)
  if (!baseDate) return false

  const targetKey = toDateKey(dateObj)
  const baseKey = toDateKey(baseDate)
  if (targetKey < baseKey) return false

  if (recurrence === 'one-time') return targetKey === baseKey
  if (recurrence === 'daily') return true
  if (recurrence === 'weekdays') return isWeekdayDay(dateObj)
  if (recurrence === 'weekends') return isWeekendDay(dateObj)
  return targetKey === baseKey
}

const buildOccurrence = (event, dateObj) => {
  if (!event?.date || !dateObj) return null
  const start = combineDateTime(dateObj, event.startTime || '00:00')
  let end

  if (event.endTime) {
    end = combineDateTime(dateObj, event.endTime)
    if (end <= start) {
      end = new Date(end.getTime() + 24 * MS_HOUR)
    }
  } else {
    const recurrence = normalizeRecurrence(event.recurrence)

    if (recurrence === 'one-time') {
      end = addMinutes(start, 1)
    } else {
      end = addMinutes(start, DEFAULT_DURATION_MINUTES)
    }
  }

  return {
    dateKey: toDateKey(dateObj),
    start,
    end
  }
}

const getRelevantOccurrence = (event, now) => {
  if (!event?.date) return null

  const today = new Date()
  const recurrence = normalizeRecurrence(event.recurrence)

  if (!eventOccursOnDate(event, today)) return null

  const start = combineDateTime(today, event.startTime || '00:00')

  let end

  if (event.endTime) {
    end = combineDateTime(today, event.endTime)
    end = addMinutes(end, 1)

    if (end <= start) {
      end = new Date(end.getTime() + 24 * MS_HOUR)
    }
  } else {
    if (recurrence === 'one-time') {
      end = addMinutes(start, 1)
    } else {
      end = addMinutes(start, 1)
    }
  }

  return {
    dateKey: toDateKey(today),
    start,
    end
  }
}

const getFirstOccurrenceWithinRange = (event, fromKey, toKey) => {
  if (!event?.date || !fromKey || !toKey) return null

  let fromDate = parseDateKey(fromKey)
  let toDate = parseDateKey(toKey)
  if (!fromDate || !toDate) return null

  if (fromDate > toDate) {
    const temp = fromDate
    fromDate = toDate
    toDate = temp
  }

  const eventBase = parseDateKey(event.date)
  if (!eventBase) return null

  const startDate = new Date(Math.max(startOfDay(eventBase).getTime(), startOfDay(fromDate).getTime()))
  const endDate = startOfDay(toDate)

  for (let cursor = new Date(startDate); cursor <= endDate; cursor.setDate(cursor.getDate() + 1)) {
    if (!eventOccursOnDate(event, cursor)) continue
    const occ = buildOccurrence(event, cursor)
    if (occ) return occ
  }

  return null
}

const isExpiredOneTimeEvent = (event, now) => {
  if (normalizeRecurrence(event?.recurrence) !== 'one-time') return false
  if (!event?.date) return false

  const baseDate = parseDateKey(event.date)
  if (!baseDate) return false

  let endOfEvent

  if (event.endTime) {
    endOfEvent = combineDateTime(baseDate, event.endTime)

    const start = combineDateTime(baseDate, event.startTime || '00:00')
    if (endOfEvent <= start) {
      endOfEvent = new Date(endOfEvent.getTime() + 24 * MS_HOUR)
    }
  } else if (event.startTime) {
    endOfEvent = addMinutes(combineDateTime(baseDate, event.startTime), 1)
  } else {
    endOfEvent = new Date(baseDate)
    endOfEvent.setHours(23, 59, 59, 999)
  }

  return now >= endOfEvent
}

const getCardStatus = (event, now) => {
  if (event.isActive === false) return 'normal'

  const occ = getRelevantOccurrence(event, now)

  if (!occ) return 'normal'

  if (now >= occ.start && now < occ.end) {
    return 'ongoing'
  }

  const diffMs = occ.start - now

  if (diffMs > 0 && diffMs <= 5 * MS_MIN) {
    return 'soon'
  }

  return 'normal'
}

const getAlertDescriptor = (diffMs) => {
  if (diffMs > ALERT_10M && diffMs <= ALERT_12H) {
    return {
      key: '12h',
      tone: 'soon',
      label: '12 hours left',
      message: 'starts in about 12 hours'
    }
  }

  if (diffMs > 0 && diffMs <= ALERT_10M) {
    return {
      key: '10m',
      tone: 'urgent',
      label: '10 minutes left',
      message: 'starts in about 10 minutes'
    }
  }

  if (diffMs <= 0 && diffMs > -ALERT_NOW_WINDOW) {
    return {
      key: 'now',
      tone: 'live',
      label: 'starting now',
      message: 'is starting right now'
    }
  }

  return null
}

const formatDateForDisplay = (dateString) => {
  if (!dateString) return '--'
  const d = parseDateKey(dateString)
  if (!d) return dateString
  const day = d.getDate()
  const monthStr = d.toLocaleString('default', { month: 'short' })
  const yearStr = d.getFullYear()
  return `${day} ${monthStr} ${yearStr}`
}

const getDisplayNameFromUser = (user) => {
  if (user?.displayName) return user.displayName
  if (user?.email) {
    const local = user.email.split('@')
    return local
      .split(/[._-]/g)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ')
  }
  return 'User'
}

const getCurrentTimeStr = () => {
  const now = new Date()
  return `${pad2(now.getHours())}:${pad2(now.getMinutes())}`
}

const RightPanel = ({ user }) => {
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

  const getAuthHeaders = async () => {
    let token = ''
    try {
      if (user && typeof user.getIdToken === 'function') {
        token = await user.getIdToken()
      } else {
        token = localStorage.getItem('token') || ''
      }
    } catch (err) {
      console.warn('Failed to get Firebase token, relying on fallback.')
      token = localStorage.getItem('token') || ''
    }

    return {
      Authorization: `Bearer ${token}`,
      'x-fallback-uid': user?.uid || 'test-user-123'
    }
  }

  const todayKey = toDateKey(new Date())

  const [currentDate, setCurrentDate] = useState(new Date())
  const [clock, setClock] = useState(Date.now())

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const totalDays = new Date(year, month + 1, 0).getDate()
  const prevMonthDays = new Date(year, month, 0).getDate()

  const now = new Date(clock)

  const [events, setEvents] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isDateModalOpen, setIsDateModalOpen] = useState(false)
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey)
  const [editEventId, setEditEventId] = useState(null)
  const [cameFromDateModal, setCameFromDateModal] = useState(false)

  const [formData, setFormData] = useState({
    date: todayKey,
    startTime: '',
    endTime: '',
    heading: '',
    description: '',
    recurrence: 'one-time'
  })

  const [sortMode, setSortMode] = useState('new')
  const [dateFilter, setDateFilter] = useState({
    from: todayKey,
    to: todayKey
  })

  const [alerts, setAlerts] = useState([])

  const firedAlertKeysRef = useRef(new Set())
  const initialAlertsShownRef = useRef(false)
  const alertTimersRef = useRef([])

  const loadSessionKeys = useCallback(() => {
    try {
      const raw = sessionStorage.getItem(FIRED_ALERTS_KEY)
      if (!raw) return new Set()
      const parsed = JSON.parse(raw)
      return new Set(Array.isArray(parsed) ? parsed : [])
    } catch (err) {
      return new Set()
    }
  }, [])

  const saveSessionKeys = useCallback((keySet) => {
    try {
      sessionStorage.setItem(FIRED_ALERTS_KEY, JSON.stringify([...keySet]))
    } catch (err) {
      // ignore
    }
  }, [])

  useEffect(() => {
    firedAlertKeysRef.current = loadSessionKeys()
    try {
      initialAlertsShownRef.current = sessionStorage.getItem(INITIAL_ALERTS_KEY) === '1'
    } catch (err) {
      initialAlertsShownRef.current = false
    }
  }, [loadSessionKeys])

  const pushAlert = useCallback((alertObj) => {
    setAlerts((prev) => {
      const next = [alertObj, ...prev]
      next.sort((a, b) => a.sortTime - b.sortTime)
      return next.slice(0, 8)
    })

    const timer = window.setTimeout(() => {
      setAlerts((prev) => prev.filter((item) => item.id !== alertObj.id))
    }, 6500)

    alertTimersRef.current.push(timer)
  }, [])

  const fireAlert = useCallback(
    (event, occurrence, descriptor, sortTime) => {
      const dedupeKey = `${event.id}|${occurrence.dateKey}|${descriptor.key}`
      if (firedAlertKeysRef.current.has(dedupeKey)) return

      firedAlertKeysRef.current.add(dedupeKey)
      saveSessionKeys(firedAlertKeysRef.current)

      pushAlert({
        id: `${dedupeKey}|${Date.now()}`,
        dedupeKey,
        title: event.heading || 'Scheduled event',
        message: descriptor.message,
        label: descriptor.label,
        time: event.startTime || '--:--',
        date: formatDateForDisplay(occurrence.dateKey),
        tone: descriptor.tone,
        sortTime
      })
    },
    [pushAlert, saveSessionKeys]
  )

  const fetchEvents = useCallback(async () => {
    if (!user) return
    try {
      const headers = await getAuthHeaders()
      const res = await fetch(`${API_URL}/api/events`, { headers })
      if (res.ok) {
        const data = await res.json()
        setEvents(Array.isArray(data) ? data : [])
      }
    } catch (error) {
      console.error('Failed to fetch events:', error)
    }
  }, [user, API_URL])

  useEffect(() => {
    fetchEvents()
  }, [fetchEvents])

  useEffect(() => {
    const tick = window.setInterval(() => {
      setClock(Date.now())
    }, 5000)

    return () => window.clearInterval(tick)
  }, [])

  useEffect(() => {
    const checkExpiry = async () => {
      if (!events.length) return

      const expiredToDeactivate = []
      for (const event of events) {
        if (isExpiredOneTimeEvent(event, now) && event.isActive !== false) {
          expiredToDeactivate.push(event)
        }
      }

      if (!expiredToDeactivate.length) return

      setEvents((prev) =>
        prev.map((e) =>
          expiredToDeactivate.some((ex) => ex.id === e.id)
            ? { ...e, isActive: false }
            : e
        )
      )

      try {
        const headers = await getAuthHeaders()
        headers['Content-Type'] = 'application/json'

        for (const event of expiredToDeactivate) {
          await fetch(`${API_URL}/api/events/${event.id}`, {
            method: 'PUT',
            headers,
            body: JSON.stringify({ ...event, isActive: false })
          })
        }
      } catch (error) {
        console.error('Failed to auto-deactivate expired event in DB:', error)
      }
    }

    checkExpiry()
  }, [events, now, API_URL, user])

  useEffect(() => {
    const checkLiveAlerts = () => {
      if (!events.length) return

      for (const event of events) {
        if (event.isActive === false) continue

        const occurrence = getRelevantOccurrence(event, now)
        if (!occurrence) continue

        const diffMs = occurrence.start.getTime() - now.getTime()
        const descriptor = getAlertDescriptor(diffMs)
        if (!descriptor) continue

        const alertKey = `${event.id}|${occurrence.dateKey}|${descriptor.key}`
        if (firedAlertKeysRef.current.has(alertKey)) continue

        fireAlert(event, occurrence, descriptor, Math.max(diffMs, 0))
      }
    }

    checkLiveAlerts()
  }, [events, now, fireAlert])

  useEffect(() => {
    if (!events.length) return
    if (initialAlertsShownRef.current) return

    const initial = []

    for (const event of events) {
      if (event.isActive === false) continue

      const occurrence = getRelevantOccurrence(event, now)
      if (!occurrence) continue

      const diffMs = occurrence.start.getTime() - now.getTime()
      const descriptor = getAlertDescriptor(diffMs)
      if (!descriptor) continue

      const dedupeKey = `${event.id}|${occurrence.dateKey}|${descriptor.key}`
      if (firedAlertKeysRef.current.has(dedupeKey)) continue

      initial.push({
        event,
        occurrence,
        descriptor,
        sortTime: Math.max(diffMs, 0)
      })
    }

    initial
      .sort((a, b) => a.sortTime - b.sortTime)
      .slice(0, 8)
      .forEach(({ event, occurrence, descriptor, sortTime }) => {
        fireAlert(event, occurrence, descriptor, sortTime)
      })

    initialAlertsShownRef.current = true
    try {
      sessionStorage.setItem(INITIAL_ALERTS_KEY, '1')
    } catch (err) {
      // ignore
    }
  }, [events, now, fireAlert])

  const handleDayClick = (dayNum) => {
    const dateKey = `${year}-${pad2(month + 1)}-${pad2(dayNum)}`
    setSelectedDateKey(dateKey)
    setIsDateModalOpen(true)
  }

  const handleAddFromDateModal = () => {
    setFormData({
      date: selectedDateKey,
      startTime: getCurrentTimeStr(),
      endTime: '',
      heading: '',
      description: '',
      recurrence: 'one-time'
    })
    setEditEventId(null)
    setIsDateModalOpen(false) 
    setCameFromDateModal(true)
    setIsModalOpen(true)
  }

  const handleAddBtnClick = () => {
    setFormData({
      date: todayKey,
      startTime: getCurrentTimeStr(),
      endTime: '',
      heading: '',
      description: '',
      recurrence: 'one-time'
    })
    setEditEventId(null)
    setCameFromDateModal(false)
    setIsModalOpen(true)
  }

  const handleEditEvent = (event) => {
    setFormData({
      date: event.date || todayKey,
      startTime: event.startTime || getCurrentTimeStr(),
      endTime: event.endTime || '',
      heading: event.heading || '',
      description: event.description || '',
      recurrence: normalizeRecurrence(event.recurrence)
    })
    setEditEventId(event.id)
    setCameFromDateModal(isDateModalOpen)
    setIsDateModalOpen(false)
    setIsModalOpen(true)
  }

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return
    try {
      const headers = await getAuthHeaders()
      const res = await fetch(`${API_URL}/api/events/${id}`, {
        method: 'DELETE',
        headers
      })
      if (res.ok) {
        setEvents((prev) => prev.filter((e) => e.id !== id))
      }
    } catch (error) {
      console.error('Failed to delete event:', error)
    }
  }

  const handleSaveEvent = async () => {
    if (formData.recurrence === 'one-time' && !formData.date) {
      alert('Please provide a Date for this one-time event.')
      return
    }

    if (!formData.heading) {
      alert('Please provide an Event Heading.')
      return
    }

    let currentIsActive = true
    if (editEventId) {
      const existing = events.find((e) => e.id === editEventId)
      if (existing && existing.isActive === false) {
        currentIsActive = false
      }
    }

    const payload = {
      ...formData,
      date: formData.recurrence === 'one-time' ? formData.date : todayKey, 
      isActive: currentIsActive,
      type: 'green'
    }

    try {
      const headers = await getAuthHeaders()
      headers['Content-Type'] = 'application/json'

      if (editEventId) {
        const res = await fetch(`${API_URL}/api/events/${editEventId}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify(payload)
        })

        if (res.ok) {
          const updatedEvent = await res.json()
          setEvents((prev) => prev.map((e) => (e.id === editEventId ? updatedEvent : e)))
        }
      } else {
        const res = await fetch(`${API_URL}/api/events`, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload)
        })

        if (res.ok) {
          const newEvent = await res.json()
          setEvents((prev) => [...prev, newEvent])
          setSortMode('all')
          setDateFilter({
            from: todayKey,
            to: todayKey
          })
        }
      }

      setIsModalOpen(false)
      setEditEventId(null)
    } catch (error) {
      console.error('Failed to save event:', error)
    }
  }

  const handleToggleActive = async (event, currentStatus) => {
    const newStatus = !currentStatus
    const isOneTime = normalizeRecurrence(event.recurrence) === 'one-time'
    
    let updatedEvent = { ...event, isActive: newStatus }

    if (newStatus && isOneTime) {
      updatedEvent.date = todayKey
      if (updatedEvent.startTime) {
        const oldStartObj = combineDateTime(new Date(), updatedEvent.startTime)
        if (oldStartObj < new Date()) {
          updatedEvent.startTime = getCurrentTimeStr()
          updatedEvent.endTime = '' 
        }
      }
    }

    setEvents((prev) =>
      prev.map((e) => (e.id === event.id ? updatedEvent : e))
    )

    try {
      const headers = await getAuthHeaders()
      headers['Content-Type'] = 'application/json'
      await fetch(`${API_URL}/api/events/${event.id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(updatedEvent)
      })
    } catch (error) {
      console.error('Failed to toggle event state:', error)
      setEvents((prev) =>
        prev.map((e) => (e.id === event.id ? { ...e, isActive: currentStatus } : e))
      )
    }
  }

  const dismissAlert = (id) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id))
  }

  const getDisplayName = () => getDisplayNameFromUser(user)

  const displayedEvents = useMemo(() => {
    const activeEvents = events

    const sortByOriginalDateTime = (a, b) => {
      const aDate = parseDateKey(a.date) || new Date(0)
      const bDate = parseDateKey(b.date) || new Date(0)

      const aTime = a.startTime ? combineDateTime(aDate, a.startTime) : aDate
      const bTime = b.startTime ? combineDateTime(bDate, b.startTime) : bDate

      return aTime - bTime
    }

    if (sortMode === 'date') {
      let from = dateFilter.from || todayKey
      let to = dateFilter.to || todayKey
      if (from > to) {
        const temp = from
        from = to
        to = temp
      }

      return activeEvents
        .map((event) => {
          const occurrence = getFirstOccurrenceWithinRange(event, from, to)
          return occurrence ? { event, occurrence } : null
        })
        .filter(Boolean)
        .sort((a, b) => a.occurrence.start - b.occurrence.start)
        .map((item) => item.event)
    }

    if (sortMode === 'new') {
      return [...activeEvents].reverse()
    }

    return [...activeEvents].sort(sortByOriginalDateTime)
  }, [events, sortMode, dateFilter.from, dateFilter.to, todayKey])

  const eventsOnSelectedDate = useMemo(() => {
    const targetDateObj = parseDateKey(selectedDateKey);
    if (!targetDateObj) return [];
    return events.filter((event) => eventOccursOnDate(event, targetDateObj));
  }, [events, selectedDateKey]);

  const renderEventCard = (event) => {
    const status = getCardStatus(event, now)
    const cardClassName = [
      'schedule-card',
      status === 'soon' ? 'schedule-card--soon' : '',
      status === 'ongoing' ? 'schedule-card--ongoing' : '',
      event.isActive === false ? 'schedule-card--inactive' : ''
    ]
      .filter(Boolean)
      .join(' ')

    const isOneTime = normalizeRecurrence(event.recurrence) === 'one-time'

    return (
      <div
        key={event.id}
        className={cardClassName}
        style={{ opacity: event.isActive === false ? 0.6 : 1 }}
      >
        <div className="card-top">
          <div className="card-title-wrap">
            <h5 style={{ textDecoration: event.isActive === false ? 'line-through' : 'none', color: event.isActive === false ? '#888' : '#333' }}>
              {event.heading}
            </h5>
            {status === 'soon' && <span className="status-pill status-pill--soon">Starts soon</span>}
            {status === 'ongoing' && <span className="status-pill status-pill--ongoing">Ongoing</span>}
          </div>

          <div className="card-actions">
            <label className="event-toggle" title="Toggle Event Status">
              <input
                type="checkbox"
                checked={event.isActive !== false}
                onChange={() => handleToggleActive(event, event.isActive !== false)}
              />
              <span className="slider round"></span>
            </label>
            <button className="edit-icon" onClick={() => handleEditEvent(event)}>
              <FontAwesomeIcon icon={faPen} />
            </button>
            <button className="delete-icon" onClick={() => handleDeleteEvent(event.id)}>
              <FontAwesomeIcon icon={faTrash} />
            </button>
          </div>
        </div>

        {event.description && <p>{event.description}</p>}

        <div className={`card-meta ${event.type || 'green'}`}>
          <div>
            <FontAwesomeIcon icon={faCalendar} />
            {isOneTime ? (
              formatDateForDisplay(event.date)
            ) : (
              <span style={{ textTransform: 'capitalize' }}>
                {normalizeRecurrence(event.recurrence)}
              </span>
            )}
          </div>

          {(event.startTime || event.endTime) && (
            <div>
              <FontAwesomeIcon icon={faClock} />
              {event.startTime || '--:--'} {event.endTime ? `- ${event.endTime}` : ''}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="right-panel">
      <div className="alerts-container">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className={`alert-toast alert-toast--${alert.tone}`}
          >
            <div className="alert-toast-icon">
              <FontAwesomeIcon icon={faBell} />
            </div>

            <div className="alert-toast-content">
              <h5>{alert.title}</h5>
              <p>{alert.message}</p>
              <span>
                {alert.date} • {alert.time}
              </span>
            </div>

            <button className="alert-close" onClick={() => dismissAlert(alert.id)}>
              <FontAwesomeIcon icon={faTimes} />
            </button>
          </div>
        ))}
      </div>

      <div className="profile-header">
        <div className="user-info">
          <img src="/profile_pic.png" alt="Profile" />
          <div>
            <h4>{getDisplayName()}</h4>
            <p style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>
              {user?.email || 'user@example.com'}
            </p>
          </div>
        </div>
        <div className="icon-btn">
          <FontAwesomeIcon icon={faEnvelope} />
        </div>
      </div>

      <div className="calendar-header">
        <h4>
          {currentDate.toLocaleString('default', { month: 'long' })} {year}
        </h4>
        <div>
          <FontAwesomeIcon
            icon={faChevronLeft}
            className="month-nav-icon"
            onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
          />
          <FontAwesomeIcon
            icon={faChevronRight}
            className="month-nav-icon"
            onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
          />
        </div>
      </div>

      <div className="calendar-grid">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="day-name">
            {day}
          </div>
        ))}

        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`prev-${i}`} style={{ color: '#ccc' }}>
            {prevMonthDays - firstDay + i + 1}
          </div>
        ))}

        {Array.from({ length: totalDays }).map((_, i) => {
          const dayNum = i + 1
          const isToday =
            dayNum === now.getDate() &&
            month === now.getMonth() &&
            year === now.getFullYear()

          const dateObj = new Date(year, month, dayNum)
          const hasEvent = events.some((event) => eventOccursOnDate(event, dateObj))

          return (
            <div
              key={i}
              className={`day-num ${isToday ? 'active' : ''} ${hasEvent ? 'marked' : ''}`}
              onClick={() => handleDayClick(dayNum)}
            >
              {dayNum}
            </div>
          )
        })}

        {Array.from({ length: (7 - ((firstDay + totalDays) % 7)) % 7 }).map((_, i) => (
          <div key={`next-${i}`} style={{ color: '#ccc' }}>
            {i + 1}
          </div>
        ))}
      </div>

      <div className="scheduled-header">
        <h4>Scheduled</h4>

        <div className="scheduled-actions">
          <select
            className="sort-select"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value)}
          >
            <option value="new">New</option>
            <option value="date">Date</option>
            <option value="all">View All</option>
          </select>

          <button className="add-btn" onClick={handleAddBtnClick}>
            <FontAwesomeIcon icon={faPlus} />
          </button>
        </div>
      </div>

      {sortMode === 'date' && (
        <div className="date-filter-row">
          <div className="date-filter-group">
            <label>From</label>
            <input
              type="date"
              value={dateFilter.from}
              onChange={(e) => setDateFilter((prev) => ({ ...prev, from: e.target.value }))}
            />
          </div>

          <div className="date-filter-group">
            <label>To</label>
            <input
              type="date"
              value={dateFilter.to}
              onChange={(e) => setDateFilter((prev) => ({ ...prev, to: e.target.value }))}
            />
          </div>
        </div>
      )}

      {displayedEvents.map((event) => renderEventCard(event))}

      {isDateModalOpen && (
        <div className="calendar-modal-overlay">
          <div className="calendar-modal" style={{ maxHeight: '85vh', display: 'flex', flexDirection: 'column' }}>
            <div className="modal-header">
              <h4>Events on {formatDateForDisplay(selectedDateKey)}</h4>
              <button className="close-btn" onClick={() => setIsDateModalOpen(false)}>
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>

            <div className="modal-body" style={{ overflowY: 'auto', flex: 1, paddingRight: '5px' }}>
              {eventsOnSelectedDate.length > 0 ? (
                eventsOnSelectedDate.map((event) => renderEventCard(event))
              ) : (
                <p style={{ textAlign: 'center', color: '#888', fontSize: '13px', margin: '20px 0' }}>
                  No events scheduled for this date.
                </p>
              )}
            </div>

            <div className="modal-footer" style={{ marginTop: '10px' }}>
              <button className="btn-save" onClick={handleAddFromDateModal}>
                <FontAwesomeIcon icon={faPlus} style={{ marginRight: '6px' }} />
                Add Event
              </button>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="calendar-modal-overlay">
          <div className="calendar-modal">
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {cameFromDateModal && (
                  <button 
                    className="close-btn" 
                    onClick={() => {
                      setIsModalOpen(false);
                      setIsDateModalOpen(true);
                    }}
                    title="Go Back"
                  >
                    <FontAwesomeIcon icon={faChevronLeft} />
                  </button>
                )}
                <h4 style={{ margin: 0 }}>{editEventId ? 'Edit Event' : 'Add New Event'}</h4>
              </div>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>

            <div className="modal-body">
              {formData.recurrence === 'one-time' && (
                <div className="input-group">
                  <label>Date *</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>
              )}

              <div className="time-row">
                <div className="input-group">
                  <label>Start Time</label>
                  <input
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  />
                </div>

                <div className="input-group">
                  <label>End Time</label>
                  <input
                    type="time"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  />
                </div>
              </div>

              <div className="input-group">
                <label>Event Heading *</label>
                <input
                  type="text"
                  placeholder="E.g., Doctor Appointment"
                  value={formData.heading}
                  onChange={(e) => setFormData({ ...formData, heading: e.target.value })}
                />
              </div>

              <div className="input-group">
                <label>Description</label>
                <textarea
                  placeholder="Optional details..."
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="input-group">
                <label>Recurrence</label>
                <select
                  value={formData.recurrence}
                  onChange={(e) => setFormData({ ...formData, recurrence: e.target.value })}
                >
                  <option value="one-time">One Time</option>
                  <option value="daily">Daily</option>
                  <option value="weekdays">Weekdays</option>
                  <option value="weekends">Weekends</option>
                </select>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-save" onClick={handleSaveEvent}>
                Save Event
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default RightPanel