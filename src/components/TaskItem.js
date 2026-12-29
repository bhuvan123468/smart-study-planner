import React from 'react';

function TaskItem({ task, onToggle, onDelete }) {
  const getDueDateBadge = () => {
    if (!task.dueDate || task.isCompleted) return null;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const due = new Date(task.dueDate);
    due.setHours(0, 0, 0, 0);
    
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return <span className="badge badge-overdue">⚠️ Overdue</span>;
    } else if (diffDays === 0) {
      return <span className="badge badge-today">⚡ Due Today</span>;
    } else {
      return <span className="badge bg-indigo-subtle text-indigo border border-indigo-subtle px-2">📅 In {diffDays} {diffDays === 1 ? 'day' : 'days'}</span>;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="col-12 mb-3">
      <div 
        className={`glass-panel p-3 ${task.isCompleted ? 'opacity-50' : ''}`}
        style={{ borderLeft: task.isCompleted ? '4px solid #6c757d' : '4px solid #6366f1' }}
      >
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start gap-2">
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
              <h5 
                className="text-white mb-0 fw-bold" 
                style={{ textDecoration: task.isCompleted ? 'line-through' : 'none', color: task.isCompleted ? '#94a3b8' : '#ffffff' }}
              >
                {task.title}
              </h5>
              <span className="badge bg-secondary">{task.subject}</span>
              {getDueDateBadge()}
            </div>
            
            {task.dueDate && (
              <span className="text-secondary small d-block mb-2">
                Due Date: <span className="text-light">{formatDate(task.dueDate)}</span>
              </span>
            )}
            
            {task.notes && (
              <p className="text-secondary small mb-0 mt-1" style={{ whiteSpace: 'pre-wrap' }}>
                {task.notes}
              </p>
            )}
          </div>
          
          <div className="d-flex gap-2 align-self-end align-self-sm-start mt-2 mt-sm-0">
            <button 
              className={`btn btn-sm ${task.isCompleted ? 'btn-outline-secondary' : 'btn-success'}`}
              onClick={() => onToggle(task._id)}
            >
              {task.isCompleted ? 'Undo' : '✓ Done'}
            </button>
            <button 
              className="btn btn-sm btn-outline-danger" 
              onClick={() => onDelete(task._id)}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TaskItem;