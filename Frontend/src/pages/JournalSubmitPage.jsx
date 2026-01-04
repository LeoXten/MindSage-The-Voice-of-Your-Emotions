// src/pages/JournalSubmitPage.jsx
import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import RightPanel from '../components/RightPanel';
import JournalSubmit from '../components/JournalSubmit/JournalSubmit';
import { useAuth } from '../contexts/AuthContext';
import '../App.css';

const JournalSubmitPage = () => {
  const location = useLocation();
  const { currentUser } = useAuth();
  const [activePage, setActivePage] = useState('journal');

  return (
    <div className="dashboard-layout">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <main className="middle-panel">
        <div className="bg-pattern">
          <div className="bg-circle circle-1"></div>
          <div className="bg-circle circle-2"></div>
          <div className="bg-circle circle-3"></div>
        </div>
        <JournalSubmit />
      </main>
      <RightPanel user={currentUser} />
    </div>
  );
};

export default JournalSubmitPage;