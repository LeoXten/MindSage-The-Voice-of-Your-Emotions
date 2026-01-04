import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './HeroSlider.css'

const HeroSlider = ({ user }) => {
  const [currentImage, setCurrentImage] = useState(0)
  const navigate = useNavigate()
  
  console.log('HeroSlider mounted, navigate function:', navigate ? 'exists' : 'undefined')
  
  const images = [
    '/dashboard_hero_images/hero1.png',
    '/dashboard_hero_images/hero2.png',
    '/dashboard_hero_images/hero3.png',
    '/dashboard_hero_images/hero4.png',
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % images.length)
    }, 10000)

    return () => clearInterval(interval)
  }, [images.length])

  const getUserFirstName = () => {
    if (user) {
      if (user.displayName) {
        return user.displayName.split(' ')[0] || 'Friend'
      }
      if (user.email) {
        return user.email.split('@')[0] || 'Friend'
      }
    }
    return 'Friend'
  }

  const handleCheckIn = (e) => {
    // Prevent default behavior and stop propagation
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }
    
    console.log('=== CHECK IN BUTTON CLICKED! ===')
    console.log('User object:', user)
    console.log('Navigate function available:', !!navigate)
    
    if (navigate) {
      console.log('Navigating to /journal...')
      navigate('/journal')
    } else {
      console.error('Navigate function not available!')
      // Fallback to window.location
      window.location.href = '/journal'
    }
  }

  return (
    <div 
      className="dashboard-hero" 
      style={{ 
        backgroundImage: `url('${images[currentImage]}')`,
        backgroundColor: '#f0f0f0'
      }}
      onClick={() => console.log('Dashboard Hero div clicked')}
    >
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.1)',
        zIndex: 1,
        pointerEvents: 'none' /* This allows clicks to pass through */
      }}></div>
      
      <div className="dashboard-hero-content">
        <h2>How do you feel, {getUserFirstName()}?</h2>
        <p>Share what you're feeling right now — in words, voice, or video.</p>
        
        <button 
          id="dashboard-checkin-btn"
          className="dashboard-hero-btn"
          onClick={handleCheckIn}
          style={{ 
            cursor: 'pointer',
            position: 'relative',
            zIndex: 10
          }}
        >
          Check In
        </button>
      </div>
    </div>
  )
}

export default HeroSlider