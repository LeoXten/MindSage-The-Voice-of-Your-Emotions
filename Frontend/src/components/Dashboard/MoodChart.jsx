import React, { useEffect, useRef } from 'react'
import Chart from 'chart.js/auto'

const MoodChart = () => {
  const chartRef = useRef(null)
  const chartInstance = useRef(null)

  useEffect(() => {
    if (chartRef.current) {
      if (chartInstance.current) {
        chartInstance.current.destroy()
      }

      const ctx = chartRef.current.getContext('2d')
      chartInstance.current = new Chart(ctx, {
        type: 'line',
        data: {
          labels: ['14', '15', '16', '17', '18', '19', '20'],
          datasets: [{
            label: 'Mood',
            data: [2, 4, 3, 2, 2, 1, 3],
            borderColor: '#f4a6c1',
            backgroundColor: 'rgba(244, 166, 193, 0.1)',
            borderWidth: 2,
            tension: 0.4,
            pointBackgroundColor: '#fff',
            pointBorderColor: '#f4a6c1',
            pointRadius: 4,
            pointHoverRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              enabled: true,
              backgroundColor: '#f5f5f5',
              titleColor: '#333',
              bodyColor: '#666',
              displayColors: false,
              padding: 10,
              callbacks: {
                title: () => '20 December, 2025',
                label: () => 'Normal mood'
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              max: 4,
              ticks: {
                callback: (value) => ['Terrible', 'Bad', 'Normal', 'Great', 'Amazing'][value],
                font: { size: 10 },
                color: '#aaa',
                padding: 10
              },
              grid: { display: false, drawBorder: false }
            },
            x: {
              grid: { color: '#f0f0f0', drawBorder: false },
              ticks: { color: '#aaa', font: { size: 10 } }
            }
          }
        }
      })
    }

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy()
      }
    }
  }, [])

  return <canvas ref={chartRef} id="moodChart" />
}

export default MoodChart