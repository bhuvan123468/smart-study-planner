import React from 'react';
import TaskItem from './TaskItem';

function TaskList({ tasks, onToggle, onDelete }) {
  if (!tasks || tasks.length === 0) {
    return (
      <div className="text-center text-muted mt-4">
        <p>No tasks to show.</p>
      </div>
    );
  }

  return (
    <div className="row">
      {tasks.map((task) => (
        <TaskItem 
          key={task._id} 
          task={task} 
          onToggle={onToggle} 
          onDelete={onDelete} 
        />
      ))}
    </div>
  );
}

export default TaskList;