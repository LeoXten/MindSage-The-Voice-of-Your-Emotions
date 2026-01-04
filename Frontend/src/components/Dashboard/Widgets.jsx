import React from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faChevronRight, faPlay } from '@fortawesome/free-solid-svg-icons'
import './Widgets.css' // Add this import

const Widgets = () => {
  return (
    <div className="widgets">
      <div className="widget-card">
        <div className="circle-progress"></div>
        <div className="widget-text" style={{ marginLeft: '10px' }}>
          <h4>Daily goals</h4>
          <span><FontAwesomeIcon icon={faChevronRight} /></span>
        </div>
      </div>

      <div className="widget-card">
        <div className="widget-text">
          <span>7 min</span>
          <h4>Daily reading</h4>
        </div>
        <span><FontAwesomeIcon icon={faChevronRight} /></span>
      </div>

      <div className="widget-card">
        <div className="widget-text">
          <span>5 min</span>
          <h4>Daily meditation</h4>
        </div>
        <div className="play-btn">
          <FontAwesomeIcon icon={faPlay} />
        </div>
      </div>
    </div>
  )
}

export default Widgets