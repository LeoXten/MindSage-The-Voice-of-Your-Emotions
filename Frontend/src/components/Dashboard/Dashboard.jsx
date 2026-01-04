import React from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faMagnifyingGlass, faCalendar } from '@fortawesome/free-solid-svg-icons'
import HeroSlider from './HeroSlider'
import MoodChart from './MoodChart'
import './Dashboard.css'

const Dashboard = ({ user }) => {
  return (
    <div className="dashboard-container">
      <div className="search-bar">
        <FontAwesomeIcon icon={faMagnifyingGlass} />
        <input type="text" placeholder="Search something..." />
      </div>

      <HeroSlider user={user} />

      <div className="chart-header">
        <h3>Mood chart <span>Track your mood easily</span></h3>
        <div className="date-dropdown">
          <FontAwesomeIcon icon={faCalendar} />
          <span>Dec 14 - Dec 20</span>
        </div>
      </div>
      
      <div className="chart-container">
        <MoodChart />
      </div>

      <div className="widgets">
        <div className="widget-card">
          <div className="circle-progress"></div>
          <div className="widget-text" style={{ marginLeft: '10px' }}>
            <h4>Daily goals</h4>
            <span>→</span>
          </div>
        </div>

        <div className="widget-card">
          <div className="widget-text">
            <span>7 min</span>
            <h4>Daily reading</h4>
          </div>
          <span>→</span>
        </div>

        <div className="widget-card">
          <div className="widget-text">
            <span>5 min</span>
            <h4>Daily meditation</h4>
          </div>
          <div className="play-btn">▶</div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard