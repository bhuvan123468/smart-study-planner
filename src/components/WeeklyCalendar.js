import React from 'react';

function WeeklyCalendar({ tasks, selectedDate, onSelectDay }) {
  // Get start of the current week (Monday)
  const getStartOfWeek = (d) => {
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    return new Date(d.setDate(diff));
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startOfWeek = getStartOfWeek(new Date());

  // Generate 7 days of the week starting from Monday
  const weekDays = [];
  for (let i = 0; i < 7; i++) {
    const dayDate = new Date(startOfWeek);
    dayDate.setDate(startOfWeek.getDate() + i);
    dayDate.setHours(0, 0, 0, 0);
    weekDays.push(dayDate);
  }

  // Helper to count incomplete tasks due on a given day
  const getTasksForDay = (date) => {
    if (!tasks || tasks.length === 0) return [];
    
    return tasks.filter(task => {
      if (task.isCompleted || !task.dueDate) return false;
      
      const due = new Date(task.dueDate);
      due.setHours(0, 0, 0, 0);
      
      return due.getTime() === date.getTime();
    });
  };

  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="glass-panel week p-3">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="text-secondary small fw-bold text-uppercase" style={{ letterSpacing: '0.05em' }}>
          This week
        </span>
        <span className="small text-secondary font-monospace">
          {weekDays[0].toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - {weekDays[6].toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
      </div>

      <div className="row g-2 text-center">
        {weekDays.map((dayDate, idx) => {
          const dayTasks = getTasksForDay(dayDate);
          const isToday = dayDate.getTime() === today.getTime();
          const isSelected = selectedDate && new Date(selectedDate).getTime() === dayDate.getTime();
          const hasTasks = dayTasks.length > 0;

          return (
            <div className="col" key={idx}>
              <button
                className="day"
                aria-label={dayDate.toDateString()}
                aria-pressed={Boolean(isSelected)}
                aria-current={isToday ? 'date' : undefined}
                onClick={() => onSelectDay(dayDate)}
              >
                <span 
                  className="small text-secondary fw-bold" 
                  style={{ fontSize: '10px', textTransform: 'uppercase' }}
                >
                  {dayNames[idx]}
                </span>
                
                {/* Day Number */}
                <span 
                  className={`fs-5 fw-bold my-1 ${isToday ? 'text-success' : 'text-dark'}`}
                  style={{ lineHeight: '1.2' }}
                >
                  {dayDate.getDate()}
                </span>

                {/* Task Indicators */}
                {hasTasks ? (
                  <div className="d-flex gap-1 justify-content-center mt-1 align-items-center" style={{ minHeight: '6px' }}>
                    {dayTasks.slice(0, 3).map((_, tIdx) => (
                      <span 
                        key={tIdx} 
                        className="status-dot saved"
                        style={{ 
                          width: '5px', 
                          height: '5px', 
                          backgroundColor: 'var(--color-accent)',
                          boxShadow: 'none'
                        }}
                      />
                    ))}
                    {dayTasks.length > 3 && (
                      <span className="text-secondary" style={{ fontSize: '7px', fontWeight: 'bold' }}>+</span>
                    )}
                  </div>
                ) : (
                  <div style={{ height: '6px' }} />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default WeeklyCalendar;
