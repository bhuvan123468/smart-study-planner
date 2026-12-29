import React from 'react';

function Alerts({ tasks }) {
  if (!tasks || tasks.length === 0) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Filter tasks
  const overdueTasks = tasks.filter(task => {
    if (task.isCompleted || !task.dueDate) return false;
    const due = new Date(task.dueDate);
    due.setHours(0, 0, 0, 0);
    return due.getTime() < today.getTime();
  });

  const dueTodayTasks = tasks.filter(task => {
    if (task.isCompleted || !task.dueDate) return false;
    const due = new Date(task.dueDate);
    due.setHours(0, 0, 0, 0);
    return due.getTime() === today.getTime();
  });

  const hasAlerts = overdueTasks.length > 0 || dueTodayTasks.length > 0;

  if (!hasAlerts) return null;

  return (
    <div className="mb-4">
      {overdueTasks.length > 0 && (
        <div className="glass-panel alert-glow-overdue p-3 mb-3 d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-3">
            <span className="fs-3">⚠️</span>
            <div>
              <h5 className="text-danger mb-0 fw-bold">Overdue Attention Required</h5>
              <p className="text-secondary small mb-0">
                You have {overdueTasks.length} {overdueTasks.length === 1 ? 'task' : 'tasks'} past the due date: {' '}
                <span className="text-white fw-bold">
                  {overdueTasks.map(t => `"${t.title}"`).join(', ')}
                </span>
              </p>
            </div>
          </div>
        </div>
      )}

      {dueTodayTasks.length > 0 && (
        <div className="glass-panel alert-glow-today p-3 mb-3 d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-3">
            <span className="fs-3">⚡</span>
            <div>
              <h5 className="text-warning mb-0 fw-bold">Due Today</h5>
              <p className="text-secondary small mb-0">
                You have {dueTodayTasks.length} {dueTodayTasks.length === 1 ? 'task' : 'tasks'} due today: {' '}
                <span className="text-white fw-bold">
                  {dueTodayTasks.map(t => `"${t.title}"`).join(', ')}
                </span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Alerts;
