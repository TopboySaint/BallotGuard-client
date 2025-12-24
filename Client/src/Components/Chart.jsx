import React, { useState, useEffect } from 'react'
import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const Chart = ({ candidates = [] }) => {
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: []
  })
  
  useEffect(() => {
    console.log('Chart received candidates:', candidates)
    
    // Check if candidates data exists and is an array
    if (!candidates || !Array.isArray(candidates) || candidates.length === 0) {
      // Set empty chart data if no candidates
      setChartData({
        labels: ['No Data'],
        datasets: [{
          label: "Votes",
          data: [0],
          backgroundColor: "rgba(128, 128, 128, 0.7)",
          borderColor: "rgba(128, 128, 128, 1)",
          borderWidth: 1,
        }]
      })
      return
    }

    // Create chart data from candidates
    const data = {
      labels: candidates.map((candidate) => candidate.candidatesName || candidate.name || 'Unknown'),
      datasets: [{
        label: "Votes",
        data: candidates.map((candidate) => candidate.votes || 0),
        backgroundColor: [
          "rgba(75, 192, 192, 0.7)",
          "rgba(255, 99, 132, 0.7)",
          "rgba(255, 205, 86, 0.7)",
          "rgba(54, 162, 235, 0.7)",
          "rgba(153, 102, 255, 0.7)",
          "rgba(255, 159, 64, 0.7)"
        ],
        borderColor: [
          "rgba(75, 192, 192, 1)",
          "rgba(255, 99, 132, 1)",
          "rgba(255, 205, 86, 1)",
          "rgba(54, 162, 235, 1)",
          "rgba(153, 102, 255, 1)",
          "rgba(255, 159, 64, 1)"
        ],
        borderWidth: 1,
      }]
    }
    
    console.log('Setting chart data:', data)
    setChartData(data)
  }, [candidates]) // Re-run when candidates change

  // Dynamically compute a clean y-axis scale based on current vote counts
  const votes = Array.isArray(candidates) ? candidates.map(c => c?.votes || 0) : []
  const maxVotes = votes.length ? Math.max(...votes) : 0
  const getStepSize = (max) => {
    if (max <= 10) return 1
    if (max <= 100) return 10
    if (max <= 1000) return 100
    // For very large counts, choose a power-of-10 step for readability
    const power = Math.pow(10, Math.floor(Math.log10(max)) - 1)
    return power
  }
  // If votes are within 0-100, force nice ticks: 0,10,20,...,100
  const useFixedHundreds = maxVotes <= 100
  const stepSize = useFixedHundreds ? 10 : getStepSize(maxVotes)
  const roundedMax = useFixedHundreds
    ? 100
    : Math.max(stepSize, Math.ceil((maxVotes || 0) / stepSize) * stepSize)

  const isSmallScreen = typeof window !== 'undefined' ? window.innerWidth < 640 : true
  const isMediumScreen = typeof window !== 'undefined' ? window.innerWidth >= 640 && window.innerWidth < 1024 : false

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    // Slightly taller charts on small screens for readability
    aspectRatio: isSmallScreen ? 1 : isMediumScreen ? 1.6 : 2.1,
    plugins: {
      legend: { 
        display: true, 
        position: "top",
        labels: {
          boxWidth: isSmallScreen ? 10 : isMediumScreen ? 12 : 15,
          padding: isSmallScreen ? 8 : isMediumScreen ? 10 : 15,
          font: {
            size: isSmallScreen ? 9 : isMediumScreen ? 11 : 12
          }
        }
      },
      title: { 
        display: true, 
        text: "Election Live Votes",
        font: {
          size: isSmallScreen ? 13 : isMediumScreen ? 15 : 16,
          weight: 'bold'
        },
        padding: {
          top: 10,
          bottom: isSmallScreen ? 10 : isMediumScreen ? 15 : 20
        }
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: roundedMax,
        grace: '5%',
        ticks: {
          stepSize: stepSize,
          precision: 0,
          font: {
            size: isSmallScreen ? 9 : isMediumScreen ? 11 : 12
          }
        },
      },
      x: {
        ticks: {
          font: {
            size: isSmallScreen ? 8 : isMediumScreen ? 10 : 11
          },
          maxRotation: isSmallScreen ? 45 : 0,
          minRotation: isSmallScreen ? 45 : 0
        }
      }
    },
  }

  return (
    <div className="w-full max-w-full overflow-x-hidden">
      <div className="relative w-full" style={{ maxWidth: '100%', height: 'auto' }}>
        <Bar data={chartData} options={options} />
      </div>
    </div>
  )
}

export default Chart
