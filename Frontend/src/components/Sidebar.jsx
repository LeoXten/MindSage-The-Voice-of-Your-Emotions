import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { 
  faTableColumns, 
  faClockRotateLeft, 
  faStar, 
  faPersonRunning,
  faCommentDots,
  faGear,
  faArrowRightFromBracket
} from '@fortawesome/free-solid-svg-icons'
import { faHeart } from '@fortawesome/free-regular-svg-icons'
import './Sidebar.css'

const Sidebar = ({ activePage, setActivePage }) => {
  const navigate = useNavigate()
  const { logout } = useAuth()

  const handleNavigation = (page) => {
    setActivePage(page)
    if (page === 'dashboard') {
      navigate('/dashboard')
    } else if (page === 'journal') {
      navigate('/journal')
    } else if (page === 'history') {
      navigate('/history')
    }
  }

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to logout?')) {
      try {
        await logout()
        navigate('/')
      } catch (error) {
        console.error('Logout error:', error)
      }
    }
  }

  const navItems = [
    { id: 'dashboard', icon: faTableColumns, label: 'Dashboard' },
    { id: 'journal', icon: faHeart, label: 'Check In' },
    { id: 'history', icon: faClockRotateLeft, label: 'History' },
    { id: 'goals', icon: faStar, label: 'Goals' },
    { id: 'activity', icon: faPersonRunning, label: 'Activity' },
    { id: 'support', icon: faCommentDots, label: 'Support' },
    { id: 'settings', icon: faGear, label: 'Settings' },
  ]

  return (
    <div className="sidebar">
      <div>
        <div className="logo-area">
          <img src="/logo.png" alt="MindSage Logo" />
          <span>MindSage</span>
        </div>
        <ul className="nav-menu">
          {navItems.map((item) => (
            <li
              key={item.id}
              className={`nav-item ${activePage === item.id ? 'active' : ''}`}
              onClick={() => handleNavigation(item.id)}
            >
              <FontAwesomeIcon icon={item.icon} />
              <span>{item.label}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="logout" onClick={handleLogout}>
        <FontAwesomeIcon icon={faArrowRightFromBracket} />
        <span>Logout</span>
      </div>
    </div>
  )
}

export default Sidebar