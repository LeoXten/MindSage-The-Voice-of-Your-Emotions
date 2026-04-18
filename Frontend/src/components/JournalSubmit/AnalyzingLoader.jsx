import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBrain } from '@fortawesome/free-solid-svg-icons';
import './AnalyzingLoader.css';

const AnalyzingLoader = ({ isComplete, onCompleteFinish, journalType }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let timer;
    if (isComplete) {
      setProgress(100);
    } else {
      if (progress < 50) {
        timer = setTimeout(() => setProgress(p => p + 1), 40); 
      } else if (progress < 80) {
        timer = setTimeout(() => setProgress(p => p + 1), 150); 
      } else if (progress < 90) {
        timer = setTimeout(() => setProgress(p => p + 1), 500); 
      }
    }
    return () => clearTimeout(timer);
  }, [progress, isComplete]);

  useEffect(() => {
    if (progress === 100 && isComplete) {
      const finishTimer = setTimeout(() => {
        onCompleteFinish();
      }, 800);
      return () => clearTimeout(finishTimer);
    }
  }, [progress, isComplete, onCompleteFinish]);

  return (
    <div className="analyzing-loader-container">
      <div className="glass-loader-card">
        
        <div className="loader-visual-core">
          {/* Animated decorative rings */}
          <div className="core-ring ring-1"></div>
          <div className="core-ring ring-2"></div>
          
          <div className={`brain-wrapper ${progress === 100 ? 'complete' : 'pulsing'}`}>
            <FontAwesomeIcon icon={faBrain} className="brain-icon" />
          </div>
        </div>

        <div className="loader-text-content">
          <h2>Analyzing {journalType} entry...</h2>
          <p className="subtitle">Mapping your emotional landscape</p>
        </div>
        
        <div className="premium-progress-section">
          <div className="progress-header">
            <span className="status-text">
              {progress < 100 ? 'Processing neural insights' : 'Analysis Complete'}
            </span>
            <span className="progress-percentage">{progress}%</span>
          </div>
          
          <div className="premium-progress-track">
            <div 
              className="premium-progress-fill" 
              style={{ width: `${progress}%` }}
            >
              {/* Shimmer effect inside the bar */}
              <div className="progress-shimmer"></div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AnalyzingLoader;