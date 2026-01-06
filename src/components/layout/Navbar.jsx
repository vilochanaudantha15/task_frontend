import React, { useState } from 'react';
import { 
  FiBell, 
  FiSearch, 
  FiUser, 
  FiSettings, 
  FiHelpCircle,
  FiMenu,
  FiX,
  FiChevronDown
} from 'react-icons/fi';
import '../../scss/navbar.scss';

const Navbar = ({ user, onLogout, toggleSidebar, isSidebarCollapsed }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const notifications = [
    { id: 1, title: 'New leave request', message: 'John Doe requested leave', time: '10 min ago', read: false },
    { id: 2, title: 'Payroll processed', message: 'Monthly payroll has been processed', time: '2 hours ago', read: true },
    { id: 3, title: 'New employee joined', message: 'Jane Smith joined the team', time: '1 day ago', read: true },
  ];

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <button 
          className="sidebar-toggle btn-icon" 
          onClick={toggleSidebar}
          aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isSidebarCollapsed ? <FiMenu size={20} /> : <FiX size={20} />}
        </button>
        
        <div className="navbar-brand">
          <div className="brand-logo">
            <span className="logo-icon">SLE</span>
          </div>
          <h1 className="brand-name">Sri Lanka Energies</h1>
        </div>
      </div>

      <div className="navbar-center">
        <div className="search-bar">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search employees, reports, or settings..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      <div className="navbar-right">
        <div className="navbar-actions">
          <button 
            className="btn-icon notification-btn"
            onClick={() => setShowNotifications(!showNotifications)}
            aria-label="Notifications"
          >
            <FiBell size={20} />
            {unreadCount > 0 && (
              <span className="notification-badge">{unreadCount}</span>
            )}
          </button>

          <button className="btn-icon" aria-label="Help">
            <FiHelpCircle size={20} />
          </button>

          <button className="btn-icon" aria-label="Settings">
            <FiSettings size={20} />
          </button>

          <div className="user-menu">
            <button 
              className="user-menu-toggle"
              onClick={() => setShowUserMenu(!showUserMenu)}
              aria-expanded={showUserMenu}
            >
              <div className="user-avatar">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} />
                ) : (
                  <FiUser size={24} />
                )}
              </div>
              <div className="user-info">
                <span className="user-name">{user?.name || 'Admin User'}</span>
                <span className="user-role">{user?.role || 'Administrator'}</span>
              </div>
              <FiChevronDown className={`dropdown-icon ${showUserMenu ? 'rotated' : ''}`} />
            </button>

            {showUserMenu && (
              <div className="dropdown-menu">
                <div className="dropdown-header">
                  <div className="dropdown-avatar">
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.name} />
                    ) : (
                      <FiUser size={32} />
                    )}
                  </div>
                  <div>
                    <h4>{user?.name || 'Admin User'}</h4>
                    <p>{user?.email || 'admin@example.com'}</p>
                  </div>
                </div>
                
                <div className="dropdown-divider"></div>
                
                <a href="/profile" className="dropdown-item">
                  <FiUser size={16} />
                  My Profile
                </a>
                
                <a href="/settings" className="dropdown-item">
                  <FiSettings size={16} />
                  Settings
                </a>
                
                <div className="dropdown-divider"></div>
                
                <button 
                  className="dropdown-item logout"
                  onClick={onLogout}
                >
                  <FiX size={16} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {showNotifications && (
        <div className="notifications-dropdown">
          <div className="notifications-header">
            <h4>Notifications</h4>
            <button 
              className="mark-all-read"
              onClick={() => {/* Mark all as read logic */}}
            >
              Mark all as read
            </button>
          </div>
          
          <div className="notifications-list">
            {notifications.map(notification => (
              <div 
                key={notification.id} 
                className={`notification-item ${notification.read ? 'read' : 'unread'}`}
              >
                <div className="notification-content">
                  <h5>{notification.title}</h5>
                  <p>{notification.message}</p>
                  <span className="notification-time">{notification.time}</span>
                </div>
                {!notification.read && (
                  <div className="notification-indicator"></div>
                )}
              </div>
            ))}
          </div>
          
          <div className="notifications-footer">
            <a href="/notifications">View all notifications</a>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;