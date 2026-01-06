import React, { useState, useEffect } from 'react';
import { FiPlus, FiFilter, FiRefreshCw } from 'react-icons/fi';
import BranchCard from '../pages/BranchCard';
import TaskBoard from '../pages/TaskBoard';
import TaskForm from '../pages/TaskForm';
import BranchStats from '../pages/BranchStats';
import '../scss/dashboard.scss';
import axios from 'axios';

// Use Vite environment variable
const API_URL = 'http://localhost:3000/api';

const Dashboard = ({ user }) => {
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [branches, setBranches] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [filteredPerson, setFilteredPerson] = useState('all');
  const [teamMembers, setTeamMembers] = useState([]);
  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Get auth token
  const getAuthToken = () => {
    return localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
  };

  // API call helper
  const apiCall = async (method, endpoint, data = null) => {
    const token = getAuthToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    };

    try {
      const response = await axios({
        method,
        url: `${API_URL}${endpoint}`,
        data,
        headers
      });
      return response.data;
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error.response?.data || error.message);
      throw error.response?.data || error.message;
    }
  };

  useEffect(() => {
    fetchData();
    
    // Update time every second
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch branches
      const branchesData = await apiCall('GET', '/branches');
      setBranches(branchesData.branches || []);
      
      // Fetch tasks
      const tasksData = await apiCall('GET', '/tasks');
      setTasks(tasksData.tasks || []);
      
      // Fetch team members (employees)
      const employeesData = await apiCall('GET', '/users/all-employees');
      setTeamMembers(employeesData.employees || []);
      
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBranchSelect = async (branch) => {
    try {
      setSelectedBranch(branch);
      setFilteredPerson('all');
      
      // Fetch tasks for selected branch
      const tasksData = await apiCall('GET', `/tasks?branch_id=${branch.id}`);
      setTasks(tasksData.tasks || []);
    } catch (error) {
      console.error('Error fetching branch tasks:', error);
      setError('Failed to load tasks for this branch.');
    }
  };

  const handleAddTask = async (newTask) => {
    try {
      // Find branch ID from branch name
      const branch = branches.find(b => b.name === newTask.branch);
      const assignee = teamMembers.find(m => m.name === newTask.assignTo);
      
      if (!branch || !assignee) {
        throw new Error('Invalid branch or assignee');
      }
      
      const taskData = {
        title: newTask.title,
        description: newTask.description,
        branch_id: branch.id,
        assigned_to: assignee.id,
        priority: newTask.priority,
        deadline: newTask.deadline
      };
      
      const response = await apiCall('POST', '/tasks', taskData);
      
      // Add new task to state
      setTasks(prev => [...prev, response.task]);
      setShowTaskForm(false);
    } catch (error) {
      console.error('Error creating task:', error);
      setError('Failed to create task.');
    }
  };

  const handleTaskUpdate = async (taskId, updates) => {
    try {
      const response = await apiCall('PUT', `/tasks/${taskId}`, updates);
      
      // Update task in state
      setTasks(prev => prev.map(task => 
        task.id === taskId ? { ...task, ...updates } : task
      ));
    } catch (error) {
      console.error('Error updating task:', error);
      setError('Failed to update task.');
    }
  };

  const handleTaskDelete = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    
    try {
      await apiCall('DELETE', `/tasks/${taskId}`);
      
      // Remove task from state
      setTasks(prev => prev.filter(task => task.id !== taskId));
    } catch (error) {
      console.error('Error deleting task:', error);
      setError('Failed to delete task.');
    }
  };

  const filterTasksByPerson = (person) => {
    setFilteredPerson(person);
  };

  const getFilteredTasks = () => {
    let filtered = selectedBranch 
      ? tasks.filter(task => task.branch_name === selectedBranch.name)
      : tasks;

    if (filteredPerson !== 'all') {
      filtered = filtered.filter(task => task.assign_to_name === filteredPerson);
    }

    return filtered;
  };

  const formatDateTime = (date) => {
    return date.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const handleBackToBranches = () => {
    setSelectedBranch(null);
    fetchData(); // Refresh data when going back
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <div className="error-alert">
          <h3>Error</h3>
          <p>{error}</p>
          <button onClick={fetchData} className="btn-retry">
            <FiRefreshCw /> Retry
          </button>
        </div>
      </div>
    );
  }

  if (selectedBranch) {
    return (
      <div className="dashboard task-management-view">
        <div className="dashboard-header">
          <div className="header-left">
            <button 
              className="btn-back"
              onClick={handleBackToBranches}
            >
              ← Back to Branches
            </button>
            <h1>{selectedBranch.name} Task Management</h1>
          </div>
          
          <div className="header-right">
            <div className="date-time-display">
              <span className="date">{formatDateTime(currentDateTime)}</span>
            </div>
            
            <button 
              className="btn-primary"
              onClick={() => setShowTaskForm(true)}
            >
              <FiPlus /> Add New Task
            </button>
          </div>
        </div>

        <div className="dashboard-controls">
          <div className="filter-controls">
            <FiFilter />
            <select 
              value={filteredPerson}
              onChange={(e) => filterTasksByPerson(e.target.value)}
              className="person-filter"
            >
              <option value="all">All Team Members</option>
              {teamMembers.map(member => (
                <option key={member.id} value={member.name}>
                  {member.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="branch-info">
            <span className="branch-icon">{selectedBranch.icon}</span>
            <span className="branch-name">{selectedBranch.name}</span>
          </div>
        </div>

        <TaskBoard 
          tasks={getFilteredTasks()}
          onTaskUpdate={handleTaskUpdate}
          onTaskDelete={handleTaskDelete}
          teamMembers={teamMembers}
        />

        <BranchStats branch={selectedBranch} />

        {showTaskForm && (
          <TaskForm
            branch={selectedBranch.name}
            teamMembers={teamMembers}
            onSubmit={handleAddTask}
            onClose={() => setShowTaskForm(false)}
            assignBy={user?.name || 'Admin'}
          />
        )}
      </div>
    );
  }

  return (
    <div className="dashboard branch-selection-view">
      <div className="dashboard-header">
        <div className="header-left">
          <h1>WorkManager</h1>
          <p className="subtitle">Select a branch to manage tasks</p>
        </div>
        
        <div className="header-right">
          <div className="date-time-display">
            <span className="date">{formatDateTime(currentDateTime)}</span>
          </div>
          <div className="user-welcome">
            Welcome, <strong>{user?.name || 'Admin'}</strong>
          </div>
        </div>
      </div>

      <div className="branches-grid">
        {branches.map(branch => (
          <BranchCard
            key={branch.id}
            branch={branch}
            onClick={() => handleBranchSelect(branch)}
          />
        ))}
      </div>

      <div className="dashboard-summary">
        <div className="summary-card">
          <h3>Total Tasks</h3>
          <p className="total-count">{tasks.length}</p>
        </div>
        <div className="summary-card">
          <h3>Active Branches</h3>
          <p className="total-count">{branches.length}</p>
        </div>
        <div className="summary-card">
          <h3>Team Members</h3>
          <p className="total-count">{teamMembers.length}</p>
        </div>
      </div>

      <button 
        className="btn-refresh" 
        onClick={fetchData}
        style={{ marginTop: '20px' }}
      >
        <FiRefreshCw /> Refresh Data
      </button>
    </div>
  );
};

export default Dashboard;