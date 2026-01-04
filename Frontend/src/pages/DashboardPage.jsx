import React, { useState } from 'react'
import Sidebar from '../components/Sidebar'
import RightPanel from '../components/RightPanel'
import Dashboard from '../components/Dashboard/Dashboard'
import { useAuth } from '../contexts/AuthContext'

const DashboardPage = () => {
  const [activePage, setActivePage] = useState('dashboard')
  const { currentUser } = useAuth()

  return (
    <div className="dashboard-layout">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <div className="middle-panel">
        <Dashboard user={currentUser} />
      </div>
      <RightPanel user={currentUser} />
    </div>
  )
}

export default DashboardPage