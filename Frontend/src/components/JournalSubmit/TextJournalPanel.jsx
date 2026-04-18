import React, { useState, useEffect } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBrain, faChartLine, faLightbulb, faArrowLeft, faChartPie } from '@fortawesome/free-solid-svg-icons'
import './TextJournalPanel.css'
import { journalAPI } from '../../utils/api'
import { useAuth } from '../../contexts/AuthContext'
import EmotionPieChart from './EmotionPieChart'
import AnalyzingLoader from './AnalyzingLoader'

// ML Server URL
const ML_SERVER_URL = 'http://localhost:5001'

const TextJournalPanel = ({ onBack, onAnalyzeComplete }) => {
  const { currentUser } = useAuth()
  const [text, setText] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isAnalysisComplete, setIsAnalysisComplete] = useState(false)
  const [pendingAnalysisResult, setPendingAnalysisResult] = useState(null)
  const [analysisResult, setAnalysisResult] = useState(null)
  const [wordCount, setWordCount] = useState(0)
  const [mlServerStatus, setMlServerStatus] = useState('unknown')

  const updateWordCount = (text) => {
    const words = text.trim() ? text.split(/\s+/).length : 0
    setWordCount(words)
  }

  const handleTextChange = (e) => {
    const value = e.target.value
    setText(value)
    updateWordCount(value)
  }

  // Function to analyze text using ML model
  const analyzeWithML = async (text) => {
    try {
      console.log('📡 Sending to ML server:', { textLength: text.length, wordCount })
      
      const response = await fetch(`${ML_SERVER_URL}/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: text })
      })

      if (!response.ok) {
        throw new Error(`ML server error: ${response.status}`)
      }

      const data = await response.json()
      console.log('✅ ML server response:', data)
      
      if (!data.success) {
        throw new Error(data.error || 'ML analysis failed')
      }

      // Get top two emotions safely
      const topTwoEmotions = data.emotions.slice(0, 2).map(e => ({
        emotion: e.emotion,
        percentage: e.percentage
      }))

      return {
        topEmotion: data.top_emotion,
        emotions: data.emotions || [],
        topTwoEmotions: topTwoEmotions,
        suggestion: data.generated_advice,
        mlAnalysis: true
      }
    } catch (error) {
      console.error('❌ ML analysis error:', error)
      throw error
    }
  }

  const getDefaultSuggestion = (emotions) => {
    // If we have two emotions, generate a combined suggestion
    if (emotions && emotions.length >= 2) {
      const primary = emotions.emotion.toLowerCase()
      const secondary = emotions.emotion.toLowerCase()
      
      const combinedSuggestions = {
        'happy_calm': "You seem to be in a wonderfully balanced state of happiness and calm. This is perfect for reflection and gratitude journaling.",
        'happy_excited': "What a vibrant combination! Your happiness mixed with excitement suggests great energy. Channel this into creative projects!",
        'happy_sad': "Mixed emotions are completely normal. Your happiness shows resilience, while the sadness needs gentle attention. Consider what brings you comfort.",
        'sad_calm': "There's a quiet dignity in feeling sad yet calm. This could be a good time for gentle self-reflection or connecting with supportive friends.",
        'sad_anxious': "Feeling both sad and anxious can be overwhelming. Remember to breathe deeply and break challenges into small, manageable steps.",
        'angry_sad': "Anger often masks deeper sadness. Acknowledging both feelings is the first step toward understanding and healing.",
        'calm_anxious': "You're experiencing both calm and anxiety - this suggests inner conflict. Grounding exercises might help find balance.",
        'neutral_happy': "Starting from a neutral place with hints of happiness is actually great! This suggests openness to positive experiences."
      }

      const key1 = `${primary}_${secondary}`
      const key2 = `${secondary}_${primary}`
      
      if (combinedSuggestions[key1]) return combinedSuggestions[key1]
      if (combinedSuggestions[key2]) return combinedSuggestions[key2]
    }

    // Fallback to single emotion suggestions
    const emotion = emotions && emotions.length > 0 ? emotions.emotion.toLowerCase() : 'neutral'
    
    const suggestions = {
      'happy': "Your positive energy is wonderful! Consider documenting what brought you this joy so you can revisit it later.",
      'happiness': "Your positive energy is wonderful! Consider documenting what brought you this joy so you can revisit it later.",
      'sad': "It's okay to feel this way. Writing about sad moments can be therapeutic. Consider what might help you feel better.",
      'sadness': "It's okay to feel this way. Writing about sad moments can be therapeutic. Consider what might help you feel better.",
      'angry': "Strong emotions are valid. Writing can help process anger. Consider what triggered this and how you might respond constructively.",
      'anger': "Strong emotions are valid. Writing can help process anger. Consider what triggered this and how you might respond constructively.",
      'anxious': "Anxiety can be overwhelming. Try breaking down what worries you into smaller, manageable parts.",
      'fear': "Anxiety can be overwhelming. Try breaking down what worries you into smaller, manageable parts.",
      'excited': "This excitement is contagious! Channel this energy into something creative or productive today.",
      'calm': "This sense of calm is precious. Consider what activities or thoughts helped you reach this peaceful state.",
      'neutral': "Thank you for sharing your thoughts. Consider writing more about how this emotion shows up in your daily life.",
      'joy': "Joy is a beautiful emotion! Notice what brings you joy and consider how to incorporate more of it into your life.",
      'love': "Love is a powerful emotion. Reflect on who or what you love and how you can express it.",
      'surprise': "Surprise can be delightful! Embrace unexpected moments and see what you can learn from them."
    }
    
    return suggestions[emotion] || suggestions.neutral
  }

  const analyzeText = async () => {
    if (!text.trim()) {
      alert("Please write something in your journal before analyzing.")
      return
    }

    if (wordCount < 3) {
      alert("Please write at least a few words to get a meaningful analysis.")
      return
    }

    if (text.length > 10000) {
      alert("Journal entry is too long. Please keep it under 10,000 characters.")
      return
    }

    // Switch UI to Loader State
    setIsAnalyzing(true)
    setIsAnalysisComplete(false)
    setAnalysisResult(null)
    setPendingAnalysisResult(null)

    try {
      let analysisData = null
      
      try {
        console.log('🤖 Attempting ML analysis...')
        const mlResult = await analyzeWithML(text)
        
        analysisData = {
          topEmotion: mlResult.topEmotion,
          emotions: mlResult.emotions,
          topTwoEmotions: mlResult.topTwoEmotions,
          suggestion: mlResult.suggestion,
          mlAnalysis: true
        }
        
        setMlServerStatus('connected')
      } catch (mlError) {
        console.warn('⚠️ ML analysis failed, using fallback:', mlError.message)
        setMlServerStatus('disconnected')
        
        const detectedEmotion = detectEmotionFromText(text)
        const secondEmotion = getSecondaryEmotion(text, detectedEmotion)
        
        const fallbackEmotions = [
          { emotion: detectedEmotion, percentage: 65, score: 0.65 },
          { emotion: secondEmotion, percentage: 25, score: 0.25 },
          { emotion: 'other', percentage: 10, score: 0.1 }
        ]
        
        const fallbackTopTwo = [
          { emotion: detectedEmotion, percentage: 65 },
          { emotion: secondEmotion, percentage: 25 }
        ]
        
        analysisData = {
          topEmotion: detectedEmotion,
          emotions: fallbackEmotions,
          topTwoEmotions: fallbackTopTwo,
          suggestion: getDefaultSuggestion(fallbackTopTwo),
          mlAnalysis: false
        }
      }

      if (analysisData.suggestion && analysisData.suggestion.length > 5000) {
        console.warn('Suggestion is very long, truncating for database');
        analysisData.suggestion = analysisData.suggestion.substring(0, 5000);
      }

      // Safe emotion parsing (Prevents the "Cannot read properties of undefined" error)
      const primaryEmotionStr = analysisData.topEmotion?.toLowerCase() || 'neutral'
      const secondaryEmotionStr = analysisData.topTwoEmotions?.emotion?.toLowerCase() || ''

      const journalData = {
        text: text,
        mood: primaryEmotionStr,
        emotionAnalysis: {
          primaryEmotion: primaryEmotionStr,
          secondaryEmotion: secondaryEmotionStr,
          emotions: analysisData.emotions,
          topTwoEmotions: analysisData.topTwoEmotions,
          confidence: analysisData.topTwoEmotions?.percentage || 0,
          suggestion: analysisData.suggestion,
          analyzedAt: new Date()
        },
        type: 'text',
        tags: [
          primaryEmotionStr,
          secondaryEmotionStr,
          'text-journal',
          analysisData.mlAnalysis ? 'ml-analyzed' : 'fallback'
        ].filter(Boolean)
      }

      console.log('📤 Sending to backend...');

      let savedJournal = null
      try {
        const token = await currentUser.getIdToken();

const response = await fetch('http://localhost:5000/api/journals', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
    'x-fallback-uid': currentUser.uid   // 🔥 CRITICAL FIX
  },
  body: JSON.stringify(journalData)
});

const savedJournal = await response.json();
        savedJournal = response.data
        console.log('💾 Journal saved successfully:', savedJournal._id)
      } catch (saveError) {
        console.error('❌ Failed to save journal:', saveError.message)
      }

      // Save to pending state to wait for loader to finish
      setPendingAnalysisResult({
        topEmotion: analysisData.topEmotion,
        emotions: analysisData.emotions,
        topTwoEmotions: analysisData.topTwoEmotions,
        suggestion: analysisData.suggestion,
        journalId: savedJournal ? savedJournal._id : null,
        mlAnalysis: analysisData.mlAnalysis,
        timestamp: new Date().toISOString(),
        userText: text
      })

      // Tell the loader the backend is done
      setIsAnalysisComplete(true)

    } catch (error) {
      console.error('❌ Error during text analysis:', error)
      alert('Analysis failed. Please try again.')
      setIsAnalyzing(false)
      setIsAnalysisComplete(false)
    }
  }

  // Called automatically when the loader hits 100%
  const handleLoaderFinish = () => {
    setIsAnalyzing(false)
    
    if (pendingAnalysisResult) {
      setAnalysisResult(pendingAnalysisResult)

      if (onAnalyzeComplete) {
        onAnalyzeComplete({
          topEmotion: (pendingAnalysisResult.topEmotion || 'neutral').toLowerCase(),
          suggestion: pendingAnalysisResult.suggestion,
          emotions: pendingAnalysisResult.emotions,
          topTwoEmotions: pendingAnalysisResult.topTwoEmotions,
          userText: pendingAnalysisResult.userText
        })
      }
    }
  }

  const detectEmotionFromText = (text) => {
    const textLower = text.toLowerCase()
    
    const emotionKeywords = {
      'happy': ['happy', 'joy', 'good', 'great', 'wonderful', 'awesome', 'fantastic', 'excellent'],
      'sad': ['sad', 'depressed', 'unhappy', 'miserable', 'lonely', 'cry', 'tears', 'upset'],
      'anxious': ['anxious', 'worried', 'nervous', 'stressed', 'stress', 'overwhelmed', 'panic', 'tense'],
      'calm': ['calm', 'peaceful', 'relaxed', 'serene', 'tranquil', 'quiet', 'still'],
      'angry': ['angry', 'mad', 'frustrated', 'annoyed', 'irritated', 'hate', 'rage'],
      'excited': ['excited', 'energetic', 'thrilled', 'pumped', 'ecstatic', 'enthusiastic'],
      'love': ['love', 'loving', 'adore', 'cherish', 'affection', 'passion'],
      'fear': ['fear', 'scared', 'afraid', 'terrified', 'frightened', 'panic']
    }

    let counts = {}
    let maxEmotion = 'neutral'
    let maxCount = 0

    Object.keys(emotionKeywords).forEach(emotion => {
      counts[emotion] = 0
      emotionKeywords[emotion].forEach(keyword => {
        const regex = new RegExp(`\\b${keyword}\\b`, 'gi')
        const matches = textLower.match(regex)
        if (matches) counts[emotion] += matches.length
      })
      
      if (counts[emotion] > maxCount) {
        maxCount = counts[emotion]
        maxEmotion = emotion
      }
    })

    return maxCount === 0 ? 'neutral' : maxEmotion
  }

  const getSecondaryEmotion = (text, primaryEmotion) => {
    const textLower = text.toLowerCase()
    
    const emotionKeywords = {
      'happy': ['happy', 'joy', 'good', 'great'],
      'sad': ['sad', 'depressed', 'unhappy', 'cry'],
      'anxious': ['anxious', 'worried', 'nervous', 'stress'],
      'calm': ['calm', 'peaceful', 'relaxed', 'serene'],
      'angry': ['angry', 'mad', 'frustrated', 'annoyed'],
      'excited': ['excited', 'energetic', 'thrilled'],
      'love': ['love', 'loving', 'adore'],
      'fear': ['fear', 'scared', 'afraid']
    }

    let counts = {}
    let secondaryEmotion = 'neutral'
    let secondaryCount = 0

    Object.keys(emotionKeywords).forEach(emotion => {
      if (emotion === primaryEmotion) return 
      
      counts[emotion] = 0
      emotionKeywords[emotion].forEach(keyword => {
        const regex = new RegExp(`\\b${keyword}\\b`, 'gi')
        const matches = textLower.match(regex)
        if (matches) counts[emotion] += matches.length
      })
      
      if (counts[emotion] > secondaryCount) {
        secondaryCount = counts[emotion]
        secondaryEmotion = emotion
      }
    })

    return secondaryCount === 0 ? 'neutral' : secondaryEmotion
  }

  const getButtonText = () => {
    if (wordCount < 10) return "Analyze My Journal"
    if (wordCount >= 10 && wordCount < 50) return "Ready to Analyze"
    return "Analyze with AI (Great Detail!)"
  }

  const emotionColors = {
    'happy': '#10B981', 'happiness': '#10B981', 'joy': '#10B981',
    'sad': '#3B82F6', 'sadness': '#3B82F6',
    'anger': '#EF4444', 'angry': '#EF4444',
    'fear': '#8B5CF6', 'anxious': '#8B5CF6',
    'surprise': '#F59E0B',
    'love': '#EC4899',
    'neutral': '#6B7280',
    'calm': '#059669',
    'excited': '#F97316', 'enthusiasm': '#F97316',
    'hate': '#DC2626',
    'relief': '#06B6D4',
    'fun': '#8B5CF6'
  };

  return (
    <div className="text-journal-panel">
      <div className="panel-header">
        <h2>Text Journal</h2>
        <p>Write freely about your day, thoughts, or feelings. Our AI will analyze your emotions and provide personalized insights.</p>
      </div>
      
      {isAnalyzing ? (
        <AnalyzingLoader 
          isComplete={isAnalysisComplete} 
          onCompleteFinish={handleLoaderFinish} 
          journalType="text" 
        />
      ) : (
        <>
          <div className="text-journal-area">
            <textarea 
              className="journal-textarea" 
              placeholder="Write your thoughts here..."
              value={text}
              onChange={handleTextChange}
            />
            <div className="text-counter">
              <span>{wordCount}</span> words
            </div>
          </div>
          
          <button 
            className="primary-btn" 
            onClick={analyzeText}
            disabled={isAnalyzing}
          >
            <FontAwesomeIcon icon={faBrain} />
            <span>{getButtonText()}</span>
          </button>
        </>
      )}
      
      {analysisResult && !isAnalyzing && (
        <div className="text-analysis-result">
          <div className="analysis-header">
            <FontAwesomeIcon icon={faChartLine} />
            <h3>AI Emotion Analysis Result</h3>
            {analysisResult.mlAnalysis && (
              <span style={{
                fontSize: '12px',
                background: '#10b981',
                color: 'white',
                padding: '3px 8px',
                borderRadius: '12px',
                marginLeft: '10px',
                fontWeight: '600'
              }}>
                Powered by AI
              </span>
            )}
          </div>
          
          <div className="emotion-chart-section">
            <EmotionPieChart emotions={analysisResult.emotions} />
          </div>
          
          <div className="top-two-emotions-section">
            <div className="emotion-badge">
              <span className="badge-label">Top Two Emotions Detected</span>
              <div className="emotions-container">
                {analysisResult.topTwoEmotions.map((emotionData, index) => (
                  <div key={index} className="emotion-card">
                    <div className="emotion-rank">
                      <span className="rank-number">{index === 0 ? '🥇' : '🥈'}</span>
                      <span className="rank-label">{index === 0 ? 'Primary' : 'Secondary'}</span>
                    </div>
                    <div 
                      className="emotion-name"
                      style={{ color: emotionColors[emotionData.emotion?.toLowerCase()] || '#6B7280' }}
                    >
                      {emotionData.emotion}
                    </div>
                    <div className="emotion-percentage">
                      <div className="percentage-bar">
                        <div 
                          className="percentage-fill"
                          style={{ 
                            width: `${emotionData.percentage}%`,
                            background: emotionColors[emotionData.emotion?.toLowerCase()] || '#6B7280'
                          }}
                        ></div>
                      </div>
                      <span className="percentage-value">{emotionData.percentage}%</span>
                    </div>
                    <div className="emotion-description">
                      {index === 0 ? 'Dominant feeling' : 'Secondary influence'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="analysis-suggestion">
            <h4><FontAwesomeIcon icon={faLightbulb} /> AI Insight & Suggestion</h4>
            <p>{analysisResult.suggestion}</p>
            {analysisResult.journalId && (
              <p style={{ 
                fontSize: '12px', 
                color: '#6b7280', 
                marginTop: '10px', 
                fontStyle: 'italic',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}>
                <span style={{ color: '#10B981' }}>✓</span>
                Journal saved successfully • {analysisResult.mlAnalysis ? 'AI Analysis' : 'Fallback Analysis'}
              </p>
            )}
          </div>
        </div>
      )}
      
      {!isAnalyzing && (
        <div className="progress-container">
          <div className="progress-bar" style={{ width: analysisResult ? '100%' : '66%' }}></div>
        </div>
      )}
      
      {!isAnalyzing && (
        <button className="back-btn" onClick={onBack}>
          <FontAwesomeIcon icon={faArrowLeft} />
          Back to journal options
        </button>
      )}
    </div>
  )
}

export default TextJournalPanel