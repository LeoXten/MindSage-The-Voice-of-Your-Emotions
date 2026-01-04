import React from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPenNib, faMicrophone, faVideo } from '@fortawesome/free-solid-svg-icons'
import './JournalSelection.css' // Add this import

const JournalSelection = ({ onSelect, selectedType }) => {
  const journalOptions = [
    {
      id: 'text',
      icon: faPenNib,
      title: 'Text Journal',
      description: 'Write down your thoughts and feelings at your own pace. Perfect for reflective moments.',
      badge: 'Reflective'
    },
    {
      id: 'audio',
      icon: faMicrophone,
      title: 'Audio Journal',
      description: 'Speak your mind freely. Sometimes it\'s easier to talk than write.',
      badge: 'Popular'
    },
    {
      id: 'video',
      icon: faVideo,
      title: 'Video Journal',
      description: 'Express yourself with voice and presence. Connect with your emotions visually.',
      badge: 'Expressive'
    }
  ]

  return (
    <div className="journal-selection">
      <div className="selection-header">
        <h2>How would you like to check in today?</h2>
        <p>Choose a journaling method that feels right for you. All your entries are private and secure.</p>
      </div>
      
      <div className="journal-cards">
        {journalOptions.map((option) => (
          <div 
            key={option.id}
            className={`journal-card ${selectedType === option.id ? 'active' : ''}`}
            onClick={() => onSelect(option.id)}
          >
            <div className="card-icon">
              <FontAwesomeIcon icon={option.icon} />
            </div>
            <h3>{option.title}</h3>
            <p>{option.description}</p>
            <div className="card-badge">{option.badge}</div>
          </div>
        ))}
      </div>
      
      <div className="progress-container">
        <div className="progress-bar" style={{ width: '33%' }}></div>
      </div>
    </div>
  )
}

export default JournalSelection