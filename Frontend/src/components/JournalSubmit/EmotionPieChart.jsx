import React, { useRef, useEffect } from 'react';
import { Pie } from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  ArcElement, 
  Tooltip, 
  Legend,
  Title
} from 'chart.js';

// Register ChartJS components
ChartJS.register(ArcElement, Tooltip, Legend, Title);

const EmotionPieChart = ({ emotions }) => {
  const chartRef = useRef(null);

  // Cleanup chart on unmount
  useEffect(() => {
    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, []);

  if (!emotions || emotions.length === 0) {
    return (
      <div className="empty-chart">
        <p>No emotion data available</p>
      </div>
    );
  }

  // Take only top 2 emotions
  let topEmotions = emotions.slice(0, 2);
  
  // If we have more than 2 emotions, combine the rest into "Others"
  if (emotions.length > 2) {
    const othersPercentage = emotions.slice(2).reduce((sum, e) => sum + e.percentage, 0);
    if (othersPercentage > 0) {
      topEmotions.push({
        emotion: 'Others',
        percentage: parseFloat(othersPercentage.toFixed(1)),
        score: emotions.slice(2).reduce((sum, e) => sum + e.score, 0) / emotions.slice(2).length
      });
    }
  }

  // Emotion color mapping
  const emotionColors = {
    'happy': '#10B981',
    'happiness': '#10B981',
    'joy': '#10B981',
    'sad': '#3B82F6',
    'sadness': '#3B82F6',
    'anger': '#EF4444',
    'angry': '#EF4444',
    'fear': '#8B5CF6',
    'anxious': '#8B5CF6',
    'surprise': '#F59E0B',
    'love': '#EC4899',
    'neutral': '#6B7280',
    'calm': '#059669',
    'excited': '#F97316',
    'enthusiasm': '#F97316',
    'hate': '#DC2626',
    'relief': '#06B6D4',
    'fun': '#8B5CF6',
    'others': '#9CA3AF'
  };

  // Prepare data for chart
  const labels = topEmotions.map(e => {
    if (e.emotion.length > 10) {
      return e.emotion.substring(0, 10) + '...';
    }
    return e.emotion;
  });
  
  const percentages = topEmotions.map(e => e.percentage);
  
  const backgroundColors = topEmotions.map(e => {
    const emotionKey = e.emotion.toLowerCase();
    return emotionColors[emotionKey] || '#6B7280';
  });

  const data = {
    labels: labels,
    datasets: [
      {
        data: percentages,
        backgroundColor: backgroundColors,
        borderColor: '#FFFFFF',
        borderWidth: 3,
        hoverBorderColor: '#FFFFFF',
        hoverBorderWidth: 4,
        hoverOffset: 20
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false, // DISABLE Chart.js built-in legend
      },
      tooltip: {
        backgroundColor: 'rgba(31, 41, 55, 0.95)',
        titleColor: '#F9FAFB',
        bodyColor: '#D1D5DB',
        titleFont: {
          size: 13,
          family: "'Inter', sans-serif"
        },
        bodyFont: {
          size: 13,
          family: "'Inter', sans-serif"
        },
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.raw || 0;
            return `${label}: ${value}%`;
          }
        }
      },
      title: {
        display: true,
        text: 'Emotion Distribution',
        font: {
          size: 16,
          family: "'Inter', sans-serif",
          weight: '600'
        },
        color: '#111827',
        padding: {
          top: 10,
          bottom: 20
        }
      }
    },
    animation: {
      animateScale: true,
      animateRotate: true,
      duration: 1000,
      easing: 'easeOutQuart'
    },
    cutout: '50%',
    rotation: -90,
    circumference: 360,
    radius: '80%'
  };

  return (
    <div className="emotion-pie-chart">
      <div className="chart-header">
        <h3>Emotion Analysis</h3>
        <p>Top emotions detected in your journal</p>
      </div>
      <div className="chart-container">
        <div style={{ 
          width: '100%', 
          height: '100%',
          position: 'relative'
        }}>
          <Pie 
            data={data} 
            options={options}
            ref={chartRef}
          />
        </div>
      </div>
      
      {/* Single Emotion Colors Legend */}
      <div className="emotion-colors-legend">
        {topEmotions.map((emotion, index) => (
          <div key={index} className="emotion-color-item">
            <div 
              className="color-dot" 
              style={{ 
                backgroundColor: emotionColors[emotion.emotion.toLowerCase()] || '#6B7280' 
              }}
            ></div>
            <span className="emotion-label">
              {emotion.emotion}: {emotion.percentage}%
            </span>
          </div>
        ))}
      </div>
      
      <div className="emotion-summary">
        <div className="summary-item">
          <span className="label">Primary Emotion:</span>
          <span className="value" style={{ 
            color: emotionColors[topEmotions[0]?.emotion?.toLowerCase()] || '#6B7280',
            fontWeight: '600'
          }}>
            {topEmotions[0]?.emotion} ({topEmotions[0]?.percentage}%)
          </span>
        </div>
        {topEmotions[1] && topEmotions[1].emotion !== 'Others' && (
          <div className="summary-item">
            <span className="label">Secondary Emotion:</span>
            <span className="value" style={{ 
              color: emotionColors[topEmotions[1]?.emotion?.toLowerCase()] || '#6B7280',
              fontWeight: '600'
            }}>
              {topEmotions[1]?.emotion} ({topEmotions[1]?.percentage}%)
            </span>
          </div>
        )}
        <div className="summary-item">
          <span className="label">Analysis Method:</span>
          <span className="value" style={{ 
            color: '#10B981', 
            fontWeight: '600',
            background: 'rgba(16, 185, 129, 0.1)',
            padding: '4px 12px',
            borderRadius: '6px'
          }}>
            AI-Powered
          </span>
        </div>
      </div>
    </div>
  );
};

export default EmotionPieChart;