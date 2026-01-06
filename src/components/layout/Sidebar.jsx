import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  FiHome,
  FiUsers,
  FiCalendar,
  FiClock,
  FiDollarSign,
  FiBarChart2,
  FiBriefcase,
  FiSettings,
  FiChevronDown,
  FiChevronRight,
  FiLogOut,
  FiUser,
  FiHelpCircle,
  FiGrid,
  FiLayers,
  FiMessageSquare
} from 'react-icons/fi';
import { MdWorkspacesOutline } from 'react-icons/md';
import '../../scss/sidebar.scss';

const Sidebar = ({ isCollapsed, user }) => {
  const [expandedMenu, setExpandedMenu] = useState(null);

  const menuItems = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      icon: <FiGrid />,
      path: '/dashboard',
      exact: true
    },
    {
      id: 'employees',
      title: 'Team',
      icon: <FiUsers />,
      path: '/employees',
      subItems: [
        { title: 'All Members', path: '/employees' },
        { title: 'Add Member', path: '/register' },
        { title: 'Departments', path: '/employees/departments' },
        { title: 'Performance', path: '/employees/performance' }
      ]
    },
    {
      id: 'projects',
      title: 'Projects',
      icon: <MdWorkspacesOutline />,
      path: '/projects',
      subItems: [
        { title: 'Active Projects', path: '/projects' },
        { title: 'Create Project', path: '/projects/create' },
        { title: 'Timeline', path: '/projects/timeline' }
      ]
    },
    {
      id: 'tasks',
      title: 'Tasks',
      icon: <FiLayers />,
      path: '/tasks',
      subItems: [
        { title: 'My Tasks', path: '/tasks' },
        { title: 'Board View', path: '/tasks/board' },
        { title: 'Calendar', path: '/tasks/calendar' }
      ]
    },
    {
      id: 'analytics',
      title: 'Analytics',
      icon: <FiBarChart2 />,
      path: '/analytics'
    },
    {
      id: 'messages',
      title: 'Messages',
      icon: <FiMessageSquare />,
      path: '/messages',
      badge: '3'
    },
    {
      id: 'settings',
      title: 'Settings',
      icon: <FiSettings />,
      path: '/settings',
      subItems: [
        { title: 'Company Info', path: '/settings' },
        { title: 'User Roles', path: '/settings/roles' },
        { title: 'Preferences', path: '/settings/preferences' }
      ]
    }
  ];

  const toggleSubMenu = (menuId) => {
    setExpandedMenu(expandedMenu === menuId ? null : menuId);
  };

  return (
    <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        {!isCollapsed && (
          <div className="company-info">
            <div className="company-logo">
              <div className="logo-shape">
                <span>TM</span>
              </div>
            </div>
            <div className="company-details">
              <h3 className="company-name">TaskFlow</h3>
              <p className="company-tagline">Modern Work Management</p>
            </div>
          </div>
        )}
        
        {isCollapsed && (
          <div className="collapsed-logo">
            <div className="logo-shape">
              <span>TF</span>
            </div>
          </div>
        )}
      </div>

      <div className="sidebar-nav">
        <div className="nav-section">
          {!isCollapsed && (
            <div className="quick-stats">
              <div className="stat-item">
                <span className="stat-value">12</span>
                <span className="stat-label">Projects</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">47</span>
                <span className="stat-label">Tasks</span>
              </div>
            </div>
          )}
          
          <ul className="nav-menu">
            {menuItems.map((item) => (
              <li key={item.id} className="nav-item">
                {item.subItems ? (
                  <div className="nav-item-with-children">
                    <button
                      className={`nav-link ${expandedMenu === item.id ? 'active expanded' : ''}`}
                      onClick={() => toggleSubMenu(item.id)}
                    >
                      <span className="nav-icon">{item.icon}</span>
                      {!isCollapsed && (
                        <>
                          <span className="nav-text">{item.title}</span>
                          <span className="nav-badge">{item.badge}</span>
                          <span className="nav-chevron">
                            {expandedMenu === item.id ? <FiChevronDown /> : <FiChevronRight />}
                          </span>
                        </>
                      )}
                    </button>
                    
                    {!isCollapsed && (
                      <div className={`submenu-container ${expandedMenu === item.id ? 'expanded' : ''}`}>
                        <ul className="submenu">
                          {item.subItems.map((subItem, index) => (
                            <li key={index}>
                              <NavLink
                                to={subItem.path}
                                className={({ isActive }) => 
                                  `submenu-link ${isActive ? 'active' : ''}`
                                }
                                end={subItem.path === item.path}
                              >
                                <span className="submenu-dot"></span>
                                {subItem.title}
                              </NavLink>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <NavLink
                    to={item.path}
                    end={item.exact}
                    className={({ isActive }) => 
                      `nav-link ${isActive ? 'active' : ''}`
                    }
                  >
                    <span className="nav-icon">{item.icon}</span>
                    {!isCollapsed && (
                      <>
                        <span className="nav-text">{item.title}</span>
                        {item.badge && (
                          <span className="nav-badge">{item.badge}</span>
                        )}
                      </>
                    )}
                  </NavLink>
                )}
              </li>
            ))}
          </ul>
        </div>

        {!isCollapsed && (
          <>
            <div className="sidebar-divider"></div>
            
            
          </>
        )}

        <div className="sidebar-footer">
          {!isCollapsed ? (
            <div className="user-profile">
              <div className="profile-main">
                <div className="profile-avatar">
                  {user?.avatar ? (
                    <img src={user.avatar} alt={user.name} />
                  ) : (
                    <div className="avatar-fallback">
                      {user?.name?.charAt(0) || 'A'}
                    </div>
                  )}
                  <div className="online-status"></div>
                </div>
                <div className="profile-info">
                  <h4 className="profile-name">{user?.name || 'Alex Johnson'}</h4>
                  <p className="profile-email">{user?.email || 'alex@taskflow.com'}</p>
                </div>
              </div>
              <div className="profile-actions">
                <button className="profile-action-btn" title="Settings">
                  <FiSettings />
                </button>
                <button className="profile-action-btn" title="Logout">
                  <FiLogOut />
                </button>
              </div>
            </div>
          ) : (
            <div className="collapsed-profile">
              <div className="profile-avatar">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} />
                ) : (
                  <div className="avatar-fallback">
                    {user?.name?.charAt(0) || 'A'}
                  </div>
                )}
                <div className="online-status"></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;