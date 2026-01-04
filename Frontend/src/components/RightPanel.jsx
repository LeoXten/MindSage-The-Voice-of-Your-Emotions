import React from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faChevronLeft, faChevronRight, faCalendar, faClock, faEnvelope } from '@fortawesome/free-solid-svg-icons'
import './RightPanel.css'

const RightPanel = ({ user }) => {
  const handleDayClick = (dayNum) => {
    console.log(`Loading events for December ${dayNum}, 2025`)
  }

  const days = [
    { num: 1, hasDot: false }, { num: 2, hasDot: false }, { num: 3, hasDot: false },
    { num: 4, hasDot: false }, { num: 5, hasDot: false }, { num: 6, hasDot: false },
    { num: 7, hasDot: false }, { num: 8, hasDot: false }, { num: 9, hasDot: false },
    { num: 10, hasDot: false }, { num: 11, hasDot: false }, { num: 12, hasDot: false },
    { num: 13, hasDot: false }, { num: 14, hasDot: false }, { num: 15, hasDot: false },
    { num: 16, hasDot: false }, { num: 17, hasDot: false }, { num: 18, hasDot: false },
    { num: 19, hasDot: false }, { num: 20, hasDot: true, active: true },
    { num: 21, hasDot: false }, { num: 22, hasDot: true }, { num: 23, hasDot: false },
    { num: 24, hasDot: true }, { num: 25, hasDot: false }, { num: 26, hasDot: false },
    { num: 27, hasDot: false }, { num: 28, hasDot: false }, { num: 29, hasDot: false },
    { num: 30, hasDot: false }, { num: 31, hasDot: false }
  ]

  const schedules = [
    {
      title: "Session with a psychologist",
      description: "Psychological blockages and barriers: how to overcome them",
      date: "22 Dec 2025",
      time: "10:00 - 11:00",
      type: "orange"
    },
    {
      title: "Webinar 'Find a confidence'",
      description: "Release the emotional baggage that's been holding you back",
      date: "24 Dec 2025",
      time: "17:00 - 18:00",
      type: "green"
    }
  ]

  // Get user display name - use Firebase display name or email username
  const getDisplayName = () => {
    if (user?.displayName) return user.displayName;
    if (user?.email) {
      // Extract name from email (e.g., "john.doe@gmail.com" -> "John Doe")
      const emailUsername = user.email.split('@')[0];
      const nameParts = emailUsername.split('.');
      const formattedName = nameParts.map(part => 
        part.charAt(0).toUpperCase() + part.slice(1)
      ).join(' ');
      return formattedName;
    }
    return 'User';
  };

  return (
    <div className="right-panel">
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
        <h4>December 2025</h4>
        <div>
          <FontAwesomeIcon icon={faChevronLeft} style={{ fontSize: '12px', marginRight: '10px' }} />
          <FontAwesomeIcon icon={faChevronRight} style={{ fontSize: '12px' }} />
        </div>
      </div>
      
      <div className="calendar-grid">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="day-name">{day}</div>
        ))}
        <div style={{ color: '#ccc' }}>30</div>
        {days.map((day, index) => (
          <div 
            key={index} 
            className={`day-num ${day.active ? 'active' : ''} ${day.hasDot ? 'has-dot' : ''}`}
            onClick={() => handleDayClick(day.num)}
          >
            {day.num}
          </div>
        ))}
        <div style={{ color: '#ccc' }}>1</div>
        <div style={{ color: '#ccc' }}>2</div>
        <div style={{ color: '#ccc' }}>3</div>
      </div>

      <div className="scheduled-header">
        <h4>Scheduled</h4>
        <a href="#" className="view-all">View all</a>
      </div>

      {schedules.map((schedule, index) => (
        <div key={index} className="schedule-card">
          <h5>{schedule.title}</h5>
          <p>{schedule.description}</p>
          <div className={`card-meta ${schedule.type}`}>
            <div><FontAwesomeIcon icon={faCalendar} /> {schedule.date}</div>
            <div><FontAwesomeIcon icon={faClock} /> {schedule.time}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default RightPanel