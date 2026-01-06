import TaskCard from './TaskCard';
import '../scss/taskBoard.scss';

const TaskBoard = ({ tasks, onTaskUpdate, onTaskDelete, teamMembers }) => {
  const columns = [
    { id: 'pending', title: '📋 Pending', status: 'pending', color: '#EF4444' },
    { id: 'in-progress', title: '⚙️ In Progress', status: 'in-progress', color: '#F59E0B' },
    { id: 'completed', title: '✅ Completed', status: 'completed', color: '#10B981' },
  ];

  const getTasksByStatus = (status) => {
    return tasks.filter(task => task.status === status);
  };

  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, status) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    onTaskUpdate(parseInt(taskId), { status });
  };

  return (
    <div className="task-board">
      {columns.map(column => (
        <div 
          key={column.id}
          className="task-column"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, column.status)}
        >
          <div className="column-header" style={{ borderTopColor: column.color }}>
            <h3>{column.title}</h3>
            <span className="task-count">{getTasksByStatus(column.status).length}</span>
          </div>
          
          <div className="column-body">
            {getTasksByStatus(column.status).map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onDragStart={handleDragStart}
                onUpdate={onTaskUpdate}
                onDelete={onTaskDelete}
                teamMembers={teamMembers}
              />
            ))}
            
            {getTasksByStatus(column.status).length === 0 && (
              <div className="empty-column">
                <p>No tasks here</p>
                <small>Drag tasks or add new ones</small>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default TaskBoard;