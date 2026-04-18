import React, { useEffect, useMemo, useState } from 'react'
import Sidebar from '../Sidebar'
import RightPanel from '../RightPanel'
import { useAuth } from '../../contexts/AuthContext'
import './History.css'

const History = () => {
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

  const [activePage, setActivePage] = useState('history')
  const [journals, setJournals] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const { currentUser } = useAuth()

  useEffect(() => {
    let isMounted = true

    const fetchHistory = async () => {
    if (!currentUser) return;

    try {
        const token = await currentUser.getIdToken();

const response = await fetch('http://localhost:5000/api/journals', {
  headers: {
    Authorization: `Bearer ${token}`,
    'x-fallback-uid': currentUser.uid   // 🔥 SAME USER
  }
});

const data = await response.json();
setJournals(data);

    } catch (error) {
        console.error('Error fetching history:', error);
    } finally {
        setLoading(false);
    }
};

    fetchHistory()

    return () => {
      isMounted = false
    }
  }, [currentUser, API_URL])

  const filteredJournals = useMemo(() => {
    return journals.filter((journal) => filter === 'all' || journal.type === filter)
  }, [journals, filter])

  const historyTitle = useMemo(() => {
    const name =
      currentUser?.displayName?.trim()?.split(/\s+/)?.[0] ||
      currentUser?.email?.split('@')?.[0] ||
      'Your'

    return `${name}'s History`
  }, [currentUser])

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    if (Number.isNaN(date.getTime())) return '--'

    return new Intl.DateTimeFormat(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date)
  }

  return (
    <div className="dashboard-layout">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />

      <div className="middle-panel history-panel">
        <div className="bg-pattern">
          <div className="bg-circle circle-1"></div>
          <div className="bg-circle circle-2"></div>
          <div className="bg-circle circle-3"></div>
        </div>

        <div className="history-content">
          <h2>{historyTitle}</h2>

          <div className="filter-controls">
            <button
              className={filter === 'all' ? 'active' : ''}
              onClick={() => setFilter('all')}
            >
              View All
            </button>
            <button
              className={filter === 'text' ? 'active' : ''}
              onClick={() => setFilter('text')}
            >
              Only Text
            </button>
            <button
              className={filter === 'audio' ? 'active' : ''}
              onClick={() => setFilter('audio')}
            >
              Only Audio
            </button>
            <button
              className={filter === 'video' ? 'active' : ''}
              onClick={() => setFilter('video')}
            >
              Only Video
            </button>
          </div>

          {loading ? (
            <p className="status-text">Loading your journal history...</p>
          ) : error ? (
            <p className="status-text no-history">{error}</p>
          ) : filteredJournals.length === 0 ? (
            <p className="status-text no-history">No entries found for this category.</p>
          ) : (
            <div className="history-list">
              {filteredJournals.map((journal) => (
                <div key={journal._id} className="history-card glass-effect">
                  <div className="history-header">
                    <span className="history-date">{formatDate(journal.createdAt)}</span>
                    <span className={`history-type type-${journal.type}`}>{journal.type}</span>
                  </div>

                  <div className="history-body">
                    <h4>Journal Entry</h4>
                    <p className="journal-text">{journal.text}</p>
                  </div>

                  {journal.emotionAnalysis &&
                    (journal.emotionAnalysis.primaryEmotion !== 'neutral' ||
                      journal.emotionAnalysis.suggestion) && (
                      <div className="history-analysis">
                        {(journal.emotionAnalysis.primaryEmotion ||
                          journal.emotionAnalysis.secondaryEmotion) && (
                          <div className="emotions-badges">
                            {journal.emotionAnalysis.primaryEmotion && (
                              <span className="emotion-badge primary">
                                {journal.emotionAnalysis.primaryEmotion}
                              </span>
                            )}
                            {journal.emotionAnalysis.secondaryEmotion && (
                              <span className="emotion-badge secondary">
                                {journal.emotionAnalysis.secondaryEmotion}
                              </span>
                            )}
                          </div>
                        )}

                        {journal.emotionAnalysis.suggestion && (
                          <div className="advice-section">
                            <h4>System Suggestion</h4>
                            <p>{journal.emotionAnalysis.suggestion}</p>
                          </div>
                        )}
                      </div>
                    )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <RightPanel user={currentUser} />
    </div>
  )
}

export default History