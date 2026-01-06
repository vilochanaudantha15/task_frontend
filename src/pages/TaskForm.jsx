import React, { useState } from 'react';
import { FiX, FiSave } from 'react-icons/fi';
import '../scss/taskForm.scss';

const TaskForm = ({ branch, teamMembers, onSubmit, onClose, assignBy }) => {
  const [taskData, setTaskData] = useState({
    title: '',
    description: '',
    assignTo: teamMembers[0]?.name || '',
    deadline: '',
    priority: 'medium',
    status: 'pending',
    branch: branch,
    assignBy: assignBy
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setTaskData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (taskData.title.trim() && taskData.deadline) {
      onSubmit(taskData);
      setTaskData({
        title: '',
        description: '',
        assignTo: teamMembers[0]?.name || '',
        deadline: '',
        priority: 'medium',
        status: 'pending',
        branch: branch,
        assignBy: assignBy
      });
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="task-form-overlay">
      <div className="task-form-modal">
        <div className="form-header">
          <h3>Add New Task for {branch}</h3>
          <button className="btn-close" onClick={onClose}>
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="task-form">
          <div className="form-group">
            <label>Task Title *</label>
            <input
              type="text"
              name="title"
              value={taskData.title}
              onChange={handleChange}
              placeholder="Enter task title"
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={taskData.description}
              onChange={handleChange}
              placeholder="Enter task description"
              rows="3"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Assign To *</label>
              <select
                name="assignTo"
                value={taskData.assignTo}
                onChange={handleChange}
                required
              >
                {teamMembers.map(member => (
                  <option key={member.id} value={member.name}>
                    {member.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Priority *</label>
              <select
                name="priority"
                value={taskData.priority}
                onChange={handleChange}
                required
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Deadline *</label>
              <input
                type="date"
                name="deadline"
                value={taskData.deadline}
                onChange={handleChange}
                min={today}
                required
              />
            </div>

            <div className="form-group">
              <label>Assigned By</label>
              <input
                type="text"
                value={assignBy}
                disabled
                className="disabled-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Branch</label>
            <input
              type="text"
              value={branch}
              disabled
              className="disabled-input"
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-submit">
              <FiSave /> Create Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;