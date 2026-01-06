import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.scss';

// Components
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';

// Pages
import Login from './pages/Login/Login';
import Dashboard from './pages/Dashboard';
import EmployeeList from './pages/EmployeeList';
import SignUp from './pages/Register/Register';




// Protected Route Wrapper Component
const ProtectedRoute = ({ children, user, onLogout, toggleSidebar, isSidebarCollapsed }) => {
  return (
    <div className="app-layout">
      <Navbar 
        user={user} 
        onLogout={onLogout}
        toggleSidebar={toggleSidebar}
        isSidebarCollapsed={isSidebarCollapsed}
      />
      <div className="main-content-wrapper">
        <Sidebar 
          isCollapsed={isSidebarCollapsed}
          user={user}
        />
        <main className={`main-content ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
          {children}
        </main>
      </div>
    </div>
  );
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  useEffect(() => {
    // Check if user is logged in
    const token = sessionStorage.getItem('authToken');
    const userData = sessionStorage.getItem('userData');
    
    if (token && userData) {
      setIsAuthenticated(true);
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    setIsAuthenticated(false);
    setUser(null);
  };

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    <Router>
      <div className="App">
        <ToastContainer 
          position="top-center"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={
            !isAuthenticated ? (
              <Login setUser={setUser} setIsAuthenticated={setIsAuthenticated} />
            ) : (
              <Navigate to="/dashboard" replace />
            )
          } />
          
          {/* Protected Routes */}
          <Route path="/dashboard" element={
            isAuthenticated ? (
              <ProtectedRoute 
                user={user} 
                onLogout={handleLogout}
                toggleSidebar={toggleSidebar}
                isSidebarCollapsed={isSidebarCollapsed}
              >
                <Dashboard user={user} />
              </ProtectedRoute>

              
            ) : (
              <Navigate to="/login" replace />
            )
          } />

           <Route path="/employees" element={
            isAuthenticated ? (
              <ProtectedRoute 
                user={user} 
                onLogout={handleLogout}
                toggleSidebar={toggleSidebar}
                isSidebarCollapsed={isSidebarCollapsed}
              >
                <EmployeeList user={user} />
              </ProtectedRoute>

              
            ) : (
              <Navigate to="/login" replace />
            )
          } />


         <Route path="/register" element={
            isAuthenticated ? (
              <ProtectedRoute 
                user={user} 
                onLogout={handleLogout}
                toggleSidebar={toggleSidebar}
                isSidebarCollapsed={isSidebarCollapsed}
              >
                <SignUp user={user} />
              </ProtectedRoute>

              
            ) : (
              <Navigate to="/login" replace />
            )
          } />
          
          
          
          
         
          
         
          {/* Catch-all route */}
          <Route path="*" element={
            <Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;