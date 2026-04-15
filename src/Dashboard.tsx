import React, { useEffect } from 'react';
import { useNavigate } from 'react-router';

export default function Dashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-content">
        <h1>Work in progress</h1>
        <button onClick={handleLogout} className="logout-button">Logout</button>
      </div>
    </div>
  );
}
