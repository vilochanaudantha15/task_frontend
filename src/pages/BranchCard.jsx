import React from 'react';
import { FiChevronRight } from 'react-icons/fi';
import '../scss/branchCard.scss';

const BranchCard = ({ branch, onClick }) => {
  const getStatusColor = (pending, total) => {
    const ratio = pending / total;
    if (ratio > 0.5) return '#EF4444';
    if (ratio > 0.2) return '#F59E0B';
    return '#10B981';
  };

  // Convert branch name to CSS class
  const getBranchClass = (name) => {
    return name.toLowerCase().replace(/\s+/g, '-');
  };

  const branchClass = getBranchClass(branch.name);
  const statusColor = getStatusColor(branch.pending, branch.tasks);

  return (
    <div 
      className={`branch-card ${branchClass}`} 
      onClick={onClick}
    >
      <div className="branch-card-header">
        <div 
          className="branch-icon" 
          style={{ 
            background: `linear-gradient(135deg, ${branch.color} 0%, ${getLighterColor(branch.color)} 100%)`
          }}
        >
          {branch.icon}
        </div>
        <div className="branch-info">
          <h3>{branch.name}</h3>
          <span className="branch-code">{branch.id}</span>
        </div>
        <FiChevronRight className="branch-arrow" />
      </div>
      
      <div className="branch-stats">
        <div className="stat-item">
          <span className="stat-value" style={{ color: branch.color }}>
            {branch.tasks}
          </span>
          <span className="stat-label">Total Tasks</span>
        </div>
        <div className="stat-item">
          <span className="stat-value" style={{ color: branch.color }}>
            {branch.pending}
          </span>
          <span className="stat-label">Pending</span>
        </div>
        <div className="stat-item">
          <span className="stat-value" style={{ color: branch.color }}>
            {branch.completed}
          </span>
          <span className="stat-label">Completed</span>
        </div>
      </div>
      
      <div className="progress-bar">
        <div 
          className="progress-fill"
          style={{ 
            width: `${(branch.completed / branch.tasks) * 100}%`,
            backgroundColor: branch.color
          }}
        ></div>
      </div>
      
      <div className="branch-footer">
        <span className="status-indicator" style={{ backgroundColor: statusColor }}></span>
        <span className="status-text">
          {branch.pending > 0 ? `${branch.pending} pending tasks` : 'All caught up!'}
        </span>
      </div>
    </div>
  );
};

// Helper function to create lighter color
const getLighterColor = (color) => {
  // Simple function to lighten hex color
  const hex = color.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  
  const lighten = (value) => Math.min(255, value + 50);
  
  const newR = lighten(r).toString(16).padStart(2, '0');
  const newG = lighten(g).toString(16).padStart(2, '0');
  const newB = lighten(b).toString(16).padStart(2, '0');
  
  return `#${newR}${newG}${newB}`;
};

export default BranchCard;