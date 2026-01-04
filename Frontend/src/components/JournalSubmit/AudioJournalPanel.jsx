import React, { useState, useRef } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { 
  faFileAudio, 
  faUpload, 
  faMicrophone, 
  faStop, 
  faTimes,
  faArrowLeft,
  faBrain
} from '@fortawesome/free-solid-svg-icons'
import './AudioJournalPanel.css' // Add this import

const AudioJournalPanel = ({ onBack, onAnalyzeComplete, journalType }) => {
  const [selectedFile, setSelectedFile] = useState(null)
  const [fileStatus, setFileStatus] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [timerInterval, setTimerInterval] = useState(null)
  
  const fileInputRef = useRef(null)

  const handleFileSelect = (file) => {
    const validTypes = ['audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/mp4', 'audio/x-m4a']
    
    if (!validTypes.includes(file.type)) {
      setFileStatus({ text: "Please select an MP3, WAV, or M4A file.", type: 'error' })
      return
    }
    
    if (file.size > 50 * 1024 * 1024) {
      setFileStatus({ text: "File size exceeds 50MB limit.", type: 'error' })
      return
    }
    
    setSelectedFile(file)
    setFileStatus({ 
      text: `Selected: ${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB)`, 
      type: 'success' 
    })
  }

  const handleDragOver = (e) => {
    e.preventDefault()
  }

  const handleDrop = (e) => {
    e.preventDefault()
    if (e.dataTransfer.files.length) {
      handleFileSelect(e.dataTransfer.files[0])
    }
  }

  const startRecording = () => {
    setIsRecording(true)
    setRecordingTime(0)
    
    const interval = setInterval(() => {
      setRecordingTime(prev => prev + 1)
    }, 1000)
    
    setTimerInterval(interval)
  }

  const stopRecording = () => {
    setIsRecording(false)
    if (timerInterval) {
      clearInterval(timerInterval)
      setTimerInterval(null)
    }
    
    setTimeout(() => {
      if (onAnalyzeComplete) {
        onAnalyzeComplete()
      }
    }, 1500)
  }

  const cancelRecording = () => {
    setIsRecording(false)
    setRecordingTime(0)
    if (timerInterval) {
      clearInterval(timerInterval)
      setTimerInterval(null)
    }
  }

  const processAudio = () => {
    if (selectedFile) {
      if (onAnalyzeComplete) {
        onAnalyzeComplete()
      }
      setSelectedFile(null)
      setFileStatus('')
    }
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0')
    const secs = (seconds % 60).toString().padStart(2, '0')
    return `${mins}:${secs}`
  }

  return (
    <div className="audio-journal-panel">
      <div className="panel-header">
        <h2>{journalType === 'audio' ? 'Audio Journal' : 'Video Journal'}</h2>
        <p>Speak freely about your day, thoughts, or feelings. Your voice carries insights that can help you understand your emotional landscape.</p>
      </div>
      
      <div className="audio-options">
        <div className="audio-option upload-option">
          <h3>Upload {journalType === 'audio' ? 'Audio' : 'Video'}</h3>
          <p>Already recorded something? Upload it here for reflection.</p>
          
          <div 
            className="upload-area" 
            onClick={() => fileInputRef.current.click()}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            <FontAwesomeIcon icon={faFileAudio} />
            <p>Drag & drop {journalType === 'audio' ? 'audio' : 'video'} file here</p>
            <p className="file-types">
              Supports: {journalType === 'audio' ? 'MP3, WAV, M4A' : 'MP4, MOV, AVI'} (Max 50MB)
            </p>
            <input 
              type="file" 
              ref={fileInputRef}
              accept={journalType === 'audio' ? 'audio/*' : 'video/*'}
              style={{ display: 'none' }}
              onChange={(e) => {
                if (e.target.files.length) {
                  handleFileSelect(e.target.files[0])
                }
              }}
            />
          </div>
          
          <button 
            className="primary-btn" 
            onClick={selectedFile ? processAudio : () => fileInputRef.current.click()}
          >
            <FontAwesomeIcon icon={selectedFile ? faBrain : faUpload} />
            {selectedFile ? 'Analyze ' + (journalType === 'audio' ? 'audio' : 'video') : 'Upload file'}
          </button>
          
          {fileStatus && (
            <p style={{ 
              marginTop: '15px', 
              color: fileStatus.type === 'error' ? 'var(--accent-pink)' : 'var(--accent-green)', 
              fontSize: '14px', 
              fontWeight: '500' 
            }}>
              {fileStatus.text}
            </p>
          )}
        </div>
        
        <div className="audio-option record-option">
          <h3>Record {journalType === 'audio' ? 'Audio' : 'Video'}</h3>
          <p>Record a new {journalType} entry. Speak from the heart without judgment.</p>
          
          <div className="recording-interface">
            <button 
              className={`record-btn ${isRecording ? 'recording' : ''}`}
              onClick={isRecording ? cancelRecording : startRecording}
            >
              <FontAwesomeIcon icon={isRecording ? faTimes : faMicrophone} />
            </button>
            
            {isRecording && (
              <div className="timer">{formatTime(recordingTime)}</div>
            )}
            
            {isRecording && (
              <div className="recording-controls">
                <button className="control-btn stop" onClick={stopRecording}>
                  <FontAwesomeIcon icon={faStop} /> Stop
                </button>
                <button className="control-btn" onClick={cancelRecording}>
                  <FontAwesomeIcon icon={faTimes} /> Cancel
                </button>
              </div>
            )}
            
            <p style={{ color: isRecording ? 'var(--accent-pink)' : 'var(--text-light)' }}>
              {isRecording ? 'Recording... Speak freely.' : 'Click the microphone to start recording'}
            </p>
          </div>
        </div>
      </div>
      
      <div className="progress-container">
        <div className="progress-bar" style={{ width: '66%' }}></div>
      </div>
      
      <button className="back-btn" onClick={onBack}>
        <FontAwesomeIcon icon={faArrowLeft} />
        Back to journal options
      </button>
    </div>
  )
}

export default AudioJournalPanel