import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Header from './NavBar.jsx';
import Menubar from './MenuBar.jsx';

// Relative API base — works on localhost AND your server
const API_BASE = '/api';

const LayoutWrapper = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    checkAuthentication();
  }, []);

  const checkAuthentication = () => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
      fetchUserInfo();
    } else {
      setIsAuthenticated(false);
      setUserInfo(null);
    }
  };

  const fetchUserInfo = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE}/auth/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUserInfo(data.user);
      } else {
        // Token might be invalid, clear it
        localStorage.removeItem('token');
        setIsAuthenticated(false);
        setUserInfo(null);
      }
    } catch (error) {
      console.error('Error fetching user info:', error);
      setIsAuthenticated(false);
      setUserInfo(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setUserInfo(null);
    navigate('/login');
  };

  const handleLogin = () => {
    navigate('/login');
  };

  return (
    <>
      <Header 
        isAuthenticated={isAuthenticated}
        userInfo={userInfo}
        onLogout={handleLogout}
        onLogin={handleLogin}
      />
      <Menubar isAuthenticated={isAuthenticated} userInfo={userInfo} />
      <Outlet context={{ isAuthenticated, userInfo }} />
    </>
  );
};

export default LayoutWrapper;