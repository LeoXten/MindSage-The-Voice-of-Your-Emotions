import React, { useState } from 'react'
import JournalSelection from './JournalSelection'
import TextJournalPanel from './TextJournalPanel'
import AudioJournalPanel from './AudioJournalPanel'
import MoodInsight from './MoodInsight'
import EmotionPieChart from './EmotionPieChart'
import './JournalSubmit.css'
import './JournalAnalysis.css'

const JournalSubmit = () => {
  const [currentView, setCurrentView] = useState('selection')
  const [selectedJournalType, setSelectedJournalType] = useState('audio')
  const [journalData, setJournalData] = useState({
    emotion: null,
    suggestion: null,
    analysisResult: null,
    userText: null  // Store user's original text
  })

  const handleJournalSelect = (type) => {
    setSelectedJournalType(type)
    if (type === 'text') {
      setCurrentView('text')
    } else if (type === 'audio' || type === 'video') {
      setCurrentView('audio')
    }
  }

  const handleBackToSelection = () => {
    setCurrentView('selection')
    setJournalData({ emotion: null, suggestion: null, analysisResult: null, userText: null })
  }

  const handleBackToAudio = () => {
    setCurrentView('audio')
  }

  const handleShowMoodInsight = (analysisData) => {
    setJournalData({
      emotion: analysisData.topEmotion,
      suggestion: analysisData.suggestion,
      analysisResult: analysisData,
      userText: analysisData.userText  // Store user's text
    })
    setCurrentView('analysis')
  }

  return (
    <div className="journal-submit-container">
      {currentView === 'selection' && (
        <JournalSelection 
          onSelect={handleJournalSelect} 
          selectedType={selectedJournalType}
        />
      )}
      
      {currentView === 'text' && (
        <TextJournalPanel 
          onBack={handleBackToSelection}
          onAnalyzeComplete={handleShowMoodInsight}
        />
      )}
      
      {currentView === 'audio' && (
        <AudioJournalPanel 
          onBack={handleBackToSelection}
          onAnalyzeComplete={handleShowMoodInsight}
          journalType={selectedJournalType}
        />
      )}
      
      {currentView === 'analysis' && journalData.analysisResult && (
        <div className="text-journal-panel">
          <div className="panel-header">
            <h2>AI Emotion Analysis</h2>
            <p>Here's what our AI discovered about your emotions</p>
          </div>
          
          {/* User's Original Journal Entry */}
          <div className="user-journal-display">
            <div className="journal-display-header">
              <h3>📝 Your Journal Entry</h3>
              <span className="word-count">
                {journalData.userText?.split(/\s+/).length || 0} words
              </span>
            </div>
            <div className="journal-content">
              <p>{journalData.userText}</p>
            </div>
          </div>
          
          <div className="text-analysis-result">
            <div className="analysis-header">
              <h3>Emotion Analysis Result</h3>
            </div>
            
            {/* Emotion Pie Chart Section */}
            <div className="emotion-chart-section">
              <EmotionPieChart emotions={journalData.analysisResult.emotions} />
            </div>
            
            {/* Top Two Emotions Display */}
            <div className="top-two-emotions-section">
              <div className="emotion-badge">
                <span className="badge-label">Top Two Emotions Detected</span>
                <div className="emotions-container">
                  {journalData.analysisResult.topTwoEmotions.map((emotionData, index) => (
                    <div key={index} className="emotion-card">
                      <div className="emotion-rank">
                        <span className="rank-number">{index === 0 ? '🥇' : '🥈'}</span>
                        <span className="rank-label">{index === 0 ? 'Primary' : 'Secondary'}</span>
                      </div>
                      <div className="emotion-name">
                        {emotionData.emotion}
                      </div>
                      <div className="emotion-percentage">
                        <div className="percentage-bar">
                          <div 
                            className="percentage-fill"
                            style={{ width: `${emotionData.percentage}%` }}
                          ></div>
                        </div>
                        <span className="percentage-value">{emotionData.percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="analysis-suggestion">
              <h4>💡 AI Insight & Suggestion</h4>
              <p>{journalData.suggestion}</p>
            </div>
            
            <div className="progress-container">
              <div className="progress-bar" style={{ width: '100%' }}></div>
            </div>
            
            <button className="primary-btn" onClick={() => {
              setCurrentView('selection')
              setJournalData({ emotion: null, suggestion: null, analysisResult: null, userText: null })
            }}>
              Start a new entry
            </button>
            
            <button className="back-btn" onClick={selectedJournalType === 'text' ? handleBackToSelection : handleBackToAudio}>
              Back to journal options
            </button>
          </div>
        </div>
      )}
      
      {currentView === 'mood' && (
        <MoodInsight 
          onNewEntry={() => {
            setCurrentView('selection')
            setJournalData({ emotion: null, suggestion: null, analysisResult: null, userText: null })
          }}
          onBack={selectedJournalType === 'text' ? handleBackToSelection : handleBackToAudio}
          emotion={journalData.emotion}
          suggestion={journalData.suggestion}
        />
      )}
    </div>
  )
}

export default JournalSubmit