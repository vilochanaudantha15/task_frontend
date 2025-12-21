import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiSearch,
  FiBell,
  FiSettings,
  FiChevronDown,
  FiHome,
  FiPackage,
  FiUsers,
  FiActivity,
  FiTrendingUp,
  FiCoffee,
  FiLoader
} from 'react-icons/fi';
import { HiOutlineLightningBolt, HiOutlineSun } from 'react-icons/hi';

// Relative API base — works on localhost AND your server
const API_BASE = '/api';

const Branches = () => {
  const navigate = useNavigate();
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      // First try authenticated endpoint
      const token = localStorage.getItem('token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`${API_BASE}/branches`, {
        headers: {
          ...headers,
          'Content-Type': 'application/json'
        }
      });
      
      let data;
      if (response.ok) {
        data = await response.json();
        setBranches(data.data || data || []);
      } else {
        // If authenticated endpoint fails, try public inventory
        await fetchPublicBranches();
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
      // Fallback to public endpoint
      await fetchPublicBranches();
    } finally {
      setLoading(false);
    }
  };

  const fetchPublicBranches = async () => {
    try {
      const response = await fetch(`${API_BASE}/browse/inventory`);
      if (response.ok) {
        const data = await response.json();
        setBranches(data.data || []);
      } else {
        setDefaultBranches();
      }
    } catch (error) {
      console.error('Error fetching public branches:', error);
      setDefaultBranches();
    }
  };

  const setDefaultBranches = () => {
    const defaultBranches = [
      {
        id: '1',
        name: 'DMHPP',
        description: 'Diesel & Hydropower Plant Management',
        location: 'Main Facility',
        stats: { items: '1,248', categories: '15', lastUpdated: '2 hours ago' }
      },
      {
        id: '2',
        name: 'KMHPP',
        description: 'Kandy Manufacturing & Hydropower Plant',
        location: 'Kandy',
        stats: { items: '892', categories: '12', lastUpdated: '4 hours ago' }
      },
      {
        id: '3',
        name: 'BMHPP',
        description: 'Biomass & Manufacturing Hydropower Plant',
        location: 'Biomass Facility',
        stats: { items: '756', categories: '10', lastUpdated: '1 day ago' }
      },
      {
        id: '4',
        name: 'SCALP',
        description: 'Supply Chain & Logistics Platform',
        location: 'Logistics Center',
        stats: { items: '2,341', categories: '18', lastUpdated: 'Today' }
      },
      {
        id: '5',
        name: 'MEMP',
        description: 'Manufacturing Equipment Management Platform',
        location: 'Manufacturing Hub',
        stats: { items: '1,567', categories: '14', lastUpdated: '3 hours ago' }
      },
      {
        id: '6',
        name: 'Solar',
        description: 'Solar Energy Production & Management',
        location: 'Solar Farm',
        stats: { items: '423', categories: '8', lastUpdated: 'Yesterday' }
      },
      {
        id: '7',
        name: 'SLE',
        description: 'Strategic Logistics & Engineering',
        location: 'Headquarters',
        stats: { items: '1,089', categories: '13', lastUpdated: 'Today' }
      },
      {
        id: '8',
        name: 'SLE HR',
        description: 'Strategic Logistics & Engineering - Human Resources',
        location: 'HR Building',
        stats: { items: '567', categories: '9', lastUpdated: '2 days ago' }
      }
    ];
    
    setBranches(defaultBranches);
  };

  const handleBranchClick = (branchId) => {
    navigate(`/branches/${branchId}/categories`);
  };

  const getBranchIcon = (branchName) => {
    if (branchName.includes('Solar')) return <HiOutlineSun />;
    return <HiOutlineLightningBolt />;
  };

  const getGradientColors = (index) => {
    const gradients = [
      { start: '#3b82f6', end: '#8b5cf6' },
      { start: '#10b981', end: '#34d399' },
      { start: '#f59e0b', end: '#fbbf24' },
      { start: '#8b5cf6', end: '#d946ef' },
      { start: '#06b6d4', end: '#3b82f6' },
      { start: '#f59e0b', end: '#f97316' },
      { start: '#10b981', end: '#22c55e' },
      { start: '#ef4444', end: '#f87171' }
    ];
    return gradients[index % gradients.length];
  };

  if (loading) {
    return (
      <div className="branches-page">
        <div className="page-header">
          <h1>Company Branches</h1>
          <p className="subtitle">Select a branch to manage its inventory</p>
        </div>
        <div className="loading">
          <FiLoader className="spinner" />
          <p>Loading branches...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="branches-page">
      <div className="page-header">
        <h1>Company Branches</h1>
        <p className="subtitle">Select a branch to manage its inventory</p>
      </div>

      <div className="branches-grid">
        {branches.map((branch, index) => {
          const colors = getGradientColors(index);
          return (
            <div
              key={branch.id}
              className="branch-card"
              style={{
                '--gradient-start': colors.start,
                '--gradient-end': colors.end
              }}
              onClick={() => handleBranchClick(branch.id)}
            >
              <div 
                className="branch-icon"
                style={{ background: colors.start }}
              >
                {getBranchIcon(branch.name)}
              </div>
              
              <h3 className="branch-name">{branch.name}</h3>
              
              <p className="branch-description">{branch.description}</p>
              {branch.location && (
                <p className="branch-location">{branch.location}</p>
              )}
              
              <div className="branch-stats">
                <div className="stat">
                  <span className="stat-value">{branch.stats?.items || 0}</span>
                  <span className="stat-label">Items</span>
                </div>
                <div className="stat">
                  <span className="stat-value">{branch.stats?.categories || 4}</span>
                  <span className="stat-label">Categories</span>
                </div>
                <div className="stat">
                  <span className="stat-value">Updated</span>
                  <span className="stat-label">{branch.stats?.lastUpdated || 'Recently'}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Branches;