import React, { useState, useEffect } from 'react';
import {
  FiPackage,
  FiShoppingCart,
  FiTrendingUp,
  FiAlertCircle,
  FiPlus,
  FiDownload,
  FiRefreshCw,
  FiFilter,
  FiArrowUp,
  FiArrowDown,
  FiLoader,
  FiUser,
  FiHome,
  FiGrid
} from 'react-icons/fi';
import { HiOutlineCube, HiOutlineCurrencyDollar } from 'react-icons/hi';

// Relative API base — works on localhost AND your server
const API_BASE = '/api';

const Dashboard = () => {
  const [stats, setStats] = useState([]);
  const [activities, setActivities] = useState([]);
  const [branchDistribution, setBranchDistribution] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userInfo, setUserInfo] = useState(null);

  useEffect(() => {
    fetchDashboardData();
    fetchUserProfile();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        // If no token, use public endpoints or show limited dashboard
        setLimitedDashboard();
        return;
      }

      const response = await fetch(`${API_BASE}/dashboard/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch dashboard data');
      }
      
      const data = await response.json();
      
      // Format stats based on user type
      const userType = userInfo?.userType || 'user';
      const formattedStats = formatDashboardStats(data.data || data, userType);
      
      setStats(formattedStats);
      setActivities(data.data?.recent_activities || data.recent_activities || []);
      setBranchDistribution(data.data?.branch_distribution || data.branch_distribution || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setDefaultData();
    } finally {
      setLoading(false);
    }
  };

  const fetchUserProfile = async () => {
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
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  const setLimitedDashboard = () => {
    const limitedStats = [
      {
        title: "Total Items",
        value: "Loading...",
        icon: <FiPackage />,
        trend: "+0%",
        positive: true,
        gradientStart: "#3b82f6",
        gradientEnd: "#8b5cf6",
        iconColor: "#60a5fa",
        description: "All inventory items"
      },
      {
        title: "Available Branches",
        value: "8",
        icon: <FiHome />,
        trend: "+2",
        positive: true,
        gradientStart: "#10b981",
        gradientEnd: "#34d399",
        iconColor: "#10b981",
        description: "Active branches"
      },
      {
        title: "Categories",
        value: "32",
        icon: <FiGrid />,
        trend: "+4",
        positive: true,
        gradientStart: "#f59e0b",
        gradientEnd: "#fbbf24",
        iconColor: "#f59e0b",
        description: "Inventory categories"
      }
    ];

    const defaultActivities = [
      { icon: <FiHome />, title: "Browse Inventory", time: "Click to view", details: "View all items" },
      { icon: <FiGrid />, title: "Explore Categories", time: "Click to explore", details: "See categories" },
      { icon: <FiUser />, title: "Login Required", time: "For full access", details: "Login for management" }
    ];

    setStats(limitedStats);
    setActivities(defaultActivities);
    setLoading(false);
  };

  const formatDashboardStats = (data, userType) => {
    if (userType === 'admin') {
      return [
        {
          title: "Total Items",
          value: data.stats?.total_items || 0,
          icon: <FiPackage />,
          trend: "+12.5%",
          positive: true,
          gradientStart: "#3b82f6",
          gradientEnd: "#8b5cf6",
          iconColor: "#60a5fa"
        },
        {
          title: "Items Today",
          value: data.stats?.items_today || 0,
          icon: <FiShoppingCart />,
          trend: "+8.2%",
          positive: true,
          gradientStart: "#10b981",
          gradientEnd: "#34d399",
          iconColor: "#10b981"
        },
        {
          title: "Low Stock",
          value: data.stats?.low_stock || 0,
          icon: <FiAlertCircle />,
          trend: data.stats?.low_stock > 0 ? "+" : "-",
          positive: data.stats?.low_stock <= 0,
          gradientStart: "#ef4444",
          gradientEnd: "#f87171",
          iconColor: "#ef4444"
        },
        {
          title: "Total Users",
          value: data.stats?.total_users || 0,
          icon: <FiUser />,
          trend: "+2",
          positive: true,
          gradientStart: "#8b5cf6",
          gradientEnd: "#d946ef",
          iconColor: "#8b5cf6"
        }
      ];
    } else {
      return [
        {
          title: "My Items",
          value: data.stats?.my_items || 0,
          icon: <FiPackage />,
          trend: "+5",
          positive: true,
          gradientStart: "#3b82f6",
          gradientEnd: "#8b5cf6",
          iconColor: "#60a5fa"
        },
        {
          title: "Today's Items",
          value: data.stats?.my_items_today || 0,
          icon: <FiShoppingCart />,
          trend: "+2",
          positive: true,
          gradientStart: "#10b981",
          gradientEnd: "#34d399",
          iconColor: "#10b981"
        },
        {
          title: "My Quantity",
          value: data.stats?.my_total_quantity || 0,
          icon: <HiOutlineCube />,
          trend: "+15%",
          positive: true,
          gradientStart: "#f59e0b",
          gradientEnd: "#fbbf24",
          iconColor: "#f59e0b"
        }
      ];
    }
  };

  const setDefaultData = () => {
    const defaultStats = [
      {
        title: "Total Products",
        value: "2,847",
        icon: <FiPackage />,
        trend: "+12.5%",
        positive: true,
        gradientStart: "#3b82f6",
        gradientEnd: "#8b5cf6",
        iconColor: "#60a5fa"
      },
      {
        title: "Orders Today",
        value: "143",
        icon: <FiShoppingCart />,
        trend: "+8.2%",
        positive: true,
        gradientStart: "#10b981",
        gradientEnd: "#34d399",
        iconColor: "#10b981"
      },
      {
        title: "Low Stock",
        value: "24",
        icon: <FiAlertCircle />,
        trend: "-3.2%",
        positive: false,
        gradientStart: "#ef4444",
        gradientEnd: "#f87171",
        iconColor: "#ef4444"
      }
    ];

    const defaultActivities = [
      { icon: <FiPlus />, title: "New product added", time: "2 minutes ago", details: "iPhone 15 Pro" },
      { icon: <FiShoppingCart />, title: "Order completed", time: "15 minutes ago", details: "$1,234.56" },
      { icon: <FiAlertCircle />, title: "Low stock alert", time: "1 hour ago", details: "MacBook Air" }
    ];

    setStats(defaultStats);
    setActivities(defaultActivities);
  };

  const quickActions = [
    { icon: <FiPlus />, text: "Add Product", path: "/branches" },
    { icon: <FiShoppingCart />, text: "Browse Inventory", path: "/branches" },
    { icon: <FiDownload />, text: "Export Data" },
    { icon: <FiRefreshCw />, text: "Refresh" },
    { icon: <FiFilter />, text: "Filter Items" },
    { icon: <FiAlertCircle />, text: "Set Alerts" }
  ];

  if (loading) {
    return (
      <div className="dashboard-container">
        <main className="dashboard">
          <div className="loading">
            <FiLoader className="spinner" />
            <p>Loading dashboard...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <main className="dashboard">
        <header className="dashboard-header">
          <div className="welcome-section">
            <h1>Inventory Dashboard</h1>
            <p className="subtitle">
              {userInfo ? `Welcome back, ${userInfo.name}!` : 'Welcome to Inventory Management'}
              {userInfo ? ` (${userInfo.userType})` : ''}
            </p>
            {!userInfo && (
              <p className="login-prompt">
                <a href="/login">Login</a> for full access to manage inventory
              </p>
            )}
          </div>
        </header>

        <div className="stats-grid">
          {stats.map((stat, index) => (
            <div 
              key={index} 
              className="stat-card"
              style={{
                '--gradient-start': stat.gradientStart,
                '--gradient-end': stat.gradientEnd,
                '--icon-color': stat.iconColor
              }}
            >
              <div className="stat-header">
                <div className="stat-info">
                  <div className="stat-title">{stat.title}</div>
                  <div className="stat-value">{stat.value}</div>
                  {stat.description && (
                    <div className="stat-description">{stat.description}</div>
                  )}
                </div>
                <div className="stat-icon">{stat.icon}</div>
              </div>
              <div className={`stat-trend ${stat.positive ? 'positive' : 'negative'}`}>
                {stat.positive ? <FiArrowUp /> : <FiArrowDown />}
                {stat.trend} from last month
              </div>
            </div>
          ))}
        </div>

        <div className="dashboard-content">
          <section className="recent-activity">
            <div className="section-header">
              <h2>Recent Activity</h2>
              <a href="#" className="view-all">View All</a>
            </div>
            <div className="activity-list">
              {activities.length > 0 ? (
                activities.map((activity, index) => (
                  <div key={index} className="activity-item">
                    <div className="activity-icon">
                      {activity.icon || <HiOutlineCube />}
                    </div>
                    <div className="activity-details">
                      <div className="activity-title">{activity.title || activity.details}</div>
                      <div className="activity-time">{activity.time}</div>
                    </div>
                    <div className="activity-amount">{activity.amount || activity.details}</div>
                  </div>
                ))
              ) : (
                <div className="no-activities">
                  <p>No recent activities</p>
                </div>
              )}
            </div>
          </section>

          <section className="quick-actions">
            <div className="section-header">
              <h2>Quick Actions</h2>
            </div>
            <div className="actions-grid">
              {quickActions.map((action, index) => (
                <button 
                  key={index} 
                  className="action-button"
                  onClick={() => {
                    if (action.path) {
                      window.location.href = action.path;
                    }
                  }}
                >
                  <div className="action-icon">{action.icon}</div>
                  <span className="action-text">{action.text}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;