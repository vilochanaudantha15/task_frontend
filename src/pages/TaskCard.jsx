import React, { useState } from 'react';
import { FiEdit2, FiTrash2, FiUser, FiCalendar, FiAlertCircle } from 'react-icons/fi';
import '../scss/taskCard.scss';

const TaskCard = ({ task, onDragStart, onUpdate, onDelete, teamMembers }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTask, setEditedTask] = useState({ 
    title: task.title,
    description: task.description,
    assigned_to: task.assigned_to,
    deadline: task.deadline,
    priority: task.priority,
    status: task.status
  });

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return '#EF4444';
      case 'medium': return '#F59E0B';
      case 'low': return '#10B981';
      default: return '#6B7280';
    }
  };

  const getInitials = (name) => {
    if (!name) return '??';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const handleSave = () => {
    const updates = {
      title: editedTask.title,
      description: editedTask.description,
      status: editedTask.status,
      priority: editedTask.priority,
      deadline: editedTask.deadline
    };
    
    if (editedTask.assigned_to !== task.assigned_to) {
      updates.assigned_to = editedTask.assigned_to;
    }
    
    onUpdate(task.id, updates);
    setIsEditing(false);
  };

  const handleStatusChange = (newStatus) => {
    onUpdate(task.id, { status: newStatus });
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      onDelete(task.id);
    }
  };

  const getDaysLeft = (deadline) => {
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysLeft = getDaysLeft(task.deadline);
  const assignee = teamMembers.find(m => m.id === task.assigned_to) || { name: 'Unknown User' };
  
  // Check if deadline is close (within 2 days) or overdue
  const isDeadlineClose = daysLeft <= 2 || daysLeft < 0;

  return (
    <div 
      className="task-card"
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      style={{ 
        // Color strip line is preserved here - always shows priority color
        borderLeftColor: getPriorityColor(task.priority),
        // Entire card turns red when deadline is close
        backgroundColor: isDeadlineClose ? '#FEE2E2' : 'white',
        borderColor: isDeadlineClose ? '#FCA5A5' : '#E5E7EB'
      }}
    >
      <div className="task-card-header">
        <div className="task-priority">
          <div 
            className="priority-dot" 
            style={{ 
              backgroundColor: getPriorityColor(task.priority),
              border: isDeadlineClose ? '2px solid #DC2626' : 'none'
            }}
          ></div>
          <span 
            className="priority-text"
            style={{ color: isDeadlineClose ? '#991B1B' : '#6B7280' }}
          >
            {task.priority}
          </span>
        </div>
        
        <div className="task-actions">
          <button 
            className="btn-icon" 
            onClick={() => setIsEditing(!isEditing)}
            style={{ color: isDeadlineClose ? '#991B1B' : '#6B7280' }}
          >
            <FiEdit2 />
          </button>
          <button 
            className="btn-icon" 
            onClick={handleDelete}
            style={{ color: isDeadlineClose ? '#991B1B' : '#6B7280' }}
          >
            <FiTrash2 />
          </button>
        </div>
      </div>

      <div className="task-content">
        <h4 
          className="task-title"
          style={{ color: isDeadlineClose ? '#991B1B' : '#111827' }}
        >
          {task.title}
        </h4>
        <p 
          className="task-description"
          style={{ color: isDeadlineClose ? '#B91C1C' : '#6B7280' }}
        >
          {task.description}
        </p>
      </div>

      <div className="task-meta">
        <div className="meta-item">
          <FiUser style={{ color: isDeadlineClose ? '#991B1B' : '#6B7280' }} />
          <div className="assignee">
            <div 
              className="assignee-avatar"
              style={{ 
                backgroundColor: isDeadlineClose ? '#DC2626' : '#4F46E5',
                color: 'white'
              }}
            >
              {getInitials(assignee.name)}
            </div>
            <span style={{ color: isDeadlineClose ? '#991B1B' : '#111827' }}>
              {assignee.name}
            </span>
          </div>
        </div>
        
        <div className="meta-item">
          <FiCalendar style={{ color: isDeadlineClose ? '#991B1B' : '#6B7280' }} />
          <div className="deadline-info">
            <span style={{ color: isDeadlineClose ? '#991B1B' : '#111827' }}>
              Deadline: {new Date(task.deadline).toLocaleDateString()}
            </span>
            {isDeadlineClose ? (
              <span 
                className="deadline-urgent"
                style={{ 
                  color: '#DC2626',
                  fontWeight: '600',
                  backgroundColor: 'rgba(220, 38, 38, 0.1)',
                  padding: '2px 6px',
                  borderRadius: '4px'
                }}
              >
                <FiAlertCircle style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                {daysLeft < 0 ? `Overdue by ${Math.abs(daysLeft)} days` : `${daysLeft} day${daysLeft !== 1 ? 's' : ''} left!`}
              </span>
            ) : daysLeft < 0 ? (
              <span className="deadline-overdue">Overdue</span>
            ) : daysLeft <= 2 ? (
              <span className="deadline-urgent">{daysLeft} days left</span>
            ) : (
              <span className="deadline-normal">{daysLeft} days left</span>
            )}
          </div>
        </div>
      </div>

      <div className="task-footer">
        <div className="status-buttons">
          <button 
            className={`status-btn ${task.status === 'pending' ? 'active' : ''}`}
            onClick={() => handleStatusChange('pending')}
            style={{ 
              backgroundColor: isDeadlineClose ? '#FECACA' : undefined,
              borderColor: isDeadlineClose ? '#DC2626' : undefined,
              color: isDeadlineClose ? '#991B1B' : undefined
            }}
          >
            Pending
          </button>
          <button 
            className={`status-btn ${task.status === 'in-progress' ? 'active' : ''}`}
            onClick={() => handleStatusChange('in-progress')}
            style={{ 
              backgroundColor: isDeadlineClose ? '#FECACA' : undefined,
              borderColor: isDeadlineClose ? '#DC2626' : undefined,
              color: isDeadlineClose ? '#991B1B' : undefined
            }}
          >
            In Progress
          </button>
          <button 
            className={`status-btn ${task.status === 'completed' ? 'active' : ''}`}
            onClick={() => handleStatusChange('completed')}
            style={{ 
              backgroundColor: isDeadlineClose ? '#FECACA' : undefined,
              borderColor: isDeadlineClose ? '#DC2626' : undefined,
              color: isDeadlineClose ? '#991B1B' : undefined
            }}
          >
            Complete
          </button>
        </div>
      </div>

      {isEditing && (
        <div 
          className="task-edit-form"
          style={{ 
            backgroundColor: isDeadlineClose ? '#FEE2E2' : 'white',
            borderColor: isDeadlineClose ? '#FCA5A5' : '#E5E7EB'
          }}
        >
          <input
            type="text"
            value={editedTask.title}
            onChange={(e) => setEditedTask({...editedTask, title: e.target.value})}
            placeholder="Task title"
            style={{ 
              borderColor: isDeadlineClose ? '#FCA5A5' : '#D1D5DB',
              color: isDeadlineClose ? '#991B1B' : '#111827'
            }}
          />
          <textarea
            value={editedTask.description}
            onChange={(e) => setEditedTask({...editedTask, description: e.target.value})}
            placeholder="Task description"
            style={{ 
              borderColor: isDeadlineClose ? '#FCA5A5' : '#D1D5DB',
              color: isDeadlineClose ? '#991B1B' : '#111827'
            }}
          />
          <select
            value={editedTask.assigned_to}
            onChange={(e) => setEditedTask({...editedTask, assigned_to: parseInt(e.target.value)})}
            style={{ 
              borderColor: isDeadlineClose ? '#FCA5A5' : '#D1D5DB',
              color: isDeadlineClose ? '#991B1B' : '#111827'
            }}
          >
            {teamMembers.map(member => (
              <option key={member.id} value={member.id}>{member.name}</option>
            ))}
          </select>
          <input
            type="date"
            value={editedTask.deadline}
            onChange={(e) => setEditedTask({...editedTask, deadline: e.target.value})}
            style={{ 
              borderColor: isDeadlineClose ? '#FCA5A5' : '#D1D5DB',
              color: isDeadlineClose ? '#991B1B' : '#111827'
            }}
          />
          <div className="edit-actions">
            <button 
              onClick={handleSave}
              style={{ 
                backgroundColor: isDeadlineClose ? '#DC2626' : '#4F46E5',
                color: 'white'
              }}
            >
              Save
            </button>
            <button 
              onClick={() => setIsEditing(false)}
              style={{ 
                backgroundColor: isDeadlineClose ? '#FCA5A5' : '#F3F4F6',
                color: isDeadlineClose ? '#991B1B' : '#6B7280'
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskCard;