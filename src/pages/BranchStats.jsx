import React from 'react';
import { FiUsers, FiCheckCircle, FiClock, FiAlertCircle } from 'react-icons/fi';
import '../scss/BranchStats.scss';

const BranchStats = ({ branch }) => {
  const stats = [
    {
      icon: <FiClock />,
      value: branch.pending,
      label: 'Pending Tasks',
      color: '#EF4444'
    },
    {
      icon: <FiAlertCircle />,
      value: branch.progress,
      label: 'In Progress',
      color: '#F59E0B'
    },
    {
      icon: <FiCheckCircle />,
      value: branch.completed,
      label: 'Completed',
      color: '#10B981'
    },
    {
      icon: <FiUsers />,
      value: branch.tasks,
      label: 'Total Tasks',
      color: '#4F46E5'
    }
  ];

  const completionRate = ((branch.completed / branch.tasks) * 100).toFixed(1);

  return (
    <div className="branch-stats-container">
      <h3>Branch Statistics</h3>
      
      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card" style={{ borderTopColor: stat.color }}>
            <div className="stat-icon" style={{ color: stat.color }}>
              {stat.icon}
            </div>
            <div className="stat-content">
              <h4>{stat.value}</h4>
              <p>{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="completion-rate">
        <div className="rate-header">
          <span>Completion Rate</span>
          <span>{completionRate}%</span>
        </div>
        <div className="rate-bar">
          <div 
            className="rate-fill" 
            style={{ 
              width: `${completionRate}%`,
              backgroundColor: completionRate > 70 ? '#10B981' : completionRate > 40 ? '#F59E0B' : '#EF4444'
            }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default BranchStats;