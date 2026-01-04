import React, { useState, useEffect } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { 
  faHeadphones, 
  faSmile, 
  faCompass, 
  faMoon, 
  faHandsHolding,
  faLightbulb,
  faPlus,
  faArrowLeft
} from '@fortawesome/free-solid-svg-icons'
import './MoodInsight.css'

const MoodInsight = ({ onNewEntry, onBack, emotion, suggestion }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(true)
  const [moodInsight, setMoodInsight] = useState(null)

  const moodInsights = [
    {
      label: "Calm",
      statement: "There's calmness in your voice today.",
      description: "Your tone suggests a sense of peace and acceptance. It's wonderful to hear you in this space of gentle reflection.",
      suggestion: "Consider taking a few moments to breathe deeply and appreciate this moment of calm. You could extend this peaceful feeling by spending a few minutes in quiet reflection today.",
      iconClass: "mood-calm-icon",
      labelClass: "mood-calm",
      icon: faSmile
    },
    {
      label: "Steady",
      statement: "Your voice sounds steady and grounded.",
      description: "There's a consistent, measured quality to your tone that suggests resilience and balance. You seem centered in your experience.",
      suggestion: "This steadiness is a strength. You might want to journal about what helps you maintain this balance, so you can return to it when needed.",
      iconClass: "mood-steady-icon",
      labelClass: "mood-steady",
      icon: faCompass
    },
    {
      label: "A Little Tired",
      statement: "You sound a little tired today.",
      description: "There's a gentle weariness in your tone that suggests you might be carrying a lot. It's okay to acknowledge when you need rest.",
      suggestion: "Be kind to yourself today. A short walk, some gentle stretching, or even just closing your eyes for five minutes could help replenish your energy.",
      iconClass: "mood-low-icon",
      labelClass: "mood-low",
      icon: faMoon
    },
    {
      label: "Heavy",
      statement: "Your tone suggests some stress — it's okay to slow down.",
      description: "There's weight in your voice that might indicate you're holding onto something difficult. Remember that feelings are temporary visitors.",
      suggestion: "Try the 4-7-8 breathing technique: breathe in for 4 seconds, hold for 7, exhale for 8. Repeat 4 times. This can help create space between you and what you're carrying.",
      iconClass: "mood-heavy-icon",
      labelClass: "mood-heavy",
      icon: faHandsHolding
    },
    {
      label: "Happy",
      statement: "Your words radiate positivity today!",
      description: "There's a joyful energy in your writing that's wonderful to see. This positive mindset can brighten your entire day.",
      suggestion: "Share this positive energy with someone else today, or write down three things you're grateful for to amplify this feeling.",
      iconClass: "mood-calm-icon",
      labelClass: "mood-calm",
      icon: faSmile
    },
    {
      label: "Sad",
      statement: "It's okay to feel this sadness.",
      description: "Your words carry a weight that suggests you're going through something difficult. Remember that all emotions are valid and temporary.",
      suggestion: "Be gentle with yourself today. A warm drink, a comforting activity, or talking to a trusted friend might help.",
      iconClass: "mood-low-icon",
      labelClass: "mood-low",
      icon: faMoon
    },
    {
      label: "Anxious",
      statement: "Your words suggest some anxiety — let's create some space.",
      description: "There's a nervous energy in your writing. Remember that anxiety is often about future worries that may never happen.",
      suggestion: "Try grounding yourself with the 5-4-3-2-1 technique: notice 5 things you see, 4 things you feel, 3 things you hear, 2 things you smell, and 1 thing you taste.",
      iconClass: "mood-heavy-icon",
      labelClass: "mood-heavy",
      icon: faHandsHolding
    },
    {
      label: "Excited",
      statement: "There's excitement bubbling in your words!",
      description: "Your enthusiasm is palpable! This energetic state is perfect for taking on new challenges or creative projects.",
      suggestion: "Channel this excitement into something productive. What's one small step you could take toward a goal that excites you?",
      iconClass: "mood-calm-icon",
      labelClass: "mood-calm",
      icon: faSmile
    }
  ]

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsAnalyzing(false)
      
      // If emotion and suggestion are provided from TextJournalPanel, use them
      if (emotion && suggestion) {
        // Find matching mood insight or use a default
        let matchedMood = moodInsights.find(insight => 
          insight.label.toLowerCase() === emotion.toLowerCase()
        )
        
        // If no exact match, find the closest
        if (!matchedMood) {
          if (emotion.toLowerCase() === 'neutral') {
            matchedMood = moodInsights[1] // Steady
          } else if (emotion.toLowerCase() === 'anger') {
            matchedMood = moodInsights[3] // Heavy
          } else {
            matchedMood = moodInsights[0] // Calm as default
          }
        }
        
        // Override the suggestion with the one from analysis
        setMoodInsight({
          ...matchedMood,
          suggestion: suggestion,
          label: emotion.charAt(0).toUpperCase() + emotion.slice(1)
        })
      } else {
        // Otherwise, use random simulation
        const randomMood = moodInsights[Math.floor(Math.random() * moodInsights.length)]
        setMoodInsight(randomMood)
      }
    }, 3000)

    return () => clearTimeout(timer)
  }, [emotion, suggestion])

  return (
    <div className="mood-insight-container">
      <div className="mood-insight-card">
        {isAnalyzing ? (
          <div className="listening-animation">
            <FontAwesomeIcon icon={faHeadphones} />
            <p>Analyzing your journal for emotional insights...</p>
            <div className="listening-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        ) : moodInsight && (
          <div className="mood-result">
            <div className={`mood-icon ${moodInsight.iconClass}`}>
              <FontAwesomeIcon icon={moodInsight.icon} />
            </div>
            
            <div className={`mood-label ${moodInsight.labelClass}`}>
              {moodInsight.label}
            </div>
            
            <h3>{moodInsight.statement}</h3>
            
            <p>{moodInsight.description}</p>
            
            <div className="suggestion">
              <h4><FontAwesomeIcon icon={faLightbulb} /> Personalized Suggestion</h4>
              <p>{moodInsight.suggestion}</p>
              {emotion && (
                <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '10px', fontStyle: 'italic' }}>
                  Based on your journal entry
                </p>
              )}
            </div>
          </div>
        )}
        
        <div className="progress-container">
          <div className="progress-bar" style={{ width: '100%' }}></div>
        </div>
        
        <button className="primary-btn" onClick={onNewEntry} style={{ marginTop: '30px' }}>
          <FontAwesomeIcon icon={faPlus} />
          Start a new entry
        </button>
        
        <button className="back-btn" onClick={onBack} style={{ marginTop: '15px' }}>
          <FontAwesomeIcon icon={faArrowLeft} />
          Back to journal options
        </button>
      </div>
    </div>
  )
}

export default MoodInsight