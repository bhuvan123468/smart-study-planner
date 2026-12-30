import { BookOpenCheck, CalendarDays, ClipboardList, Layers, NotebookPen, Timer, Plus, LogOut } from 'lucide-react';
import React, { useState, useEffect, useContext } from 'react';
import axios from '../api';
import { useNavigate } from 'react-router-dom';

// Import our global state, icons, and components
import { AuthContext } from '../context/AuthContext';
import TaskForm from '../components/TaskForm';
import TaskList from '../components/TaskList';
import Alerts from '../components/Alerts';
import PomodoroTimer from '../components/PomodoroTimer';
import WeeklyCalendar from '../components/WeeklyCalendar';

// Quiz Components
import QuizList from '../components/QuizList';
import QuizCreator from '../components/QuizCreator';

// Flashcard Components
import FlashcardList from '../components/FlashcardList';
import FlashcardCreator from '../components/FlashcardCreator';

// Notebook Component
import Notebook from '../components/Notebook';

const tools = [
  ['tasks', 'Tasks', CalendarDays],
  ['quizzes', 'Quizzes', ClipboardList],
  ['flashcards', 'Flashcards', Layers],
  ['notebook', 'Notebook', NotebookPen],
  ['timer', 'Focus timer', Timer]
];

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' | 'quizzes' | 'flashcards' | 'timer'
  const [showQuizCreator, setShowQuizCreator] = useState(false);
  const [showCardCreator, setShowCardCreator] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);

  // Helper to filter tasks based on selected calendar date
  const getFilteredTasks = () => {
    if (!selectedDate) return tasks;
    const filterDate = new Date(selectedDate);
    filterDate.setHours(0, 0, 0, 0);

    return tasks.filter(task => {
      if (!task.dueDate) return false;
      const due = new Date(task.dueDate);
      due.setHours(0, 0, 0, 0);
      return due.getTime() === filterDate.getTime();
    });
  };

  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const TASKS_API = '/tasks';

  // Axios request config with authorization headers
  const getAuthConfig = () => {
    return {
      headers: {
        Authorization: `Bearer ${user?.token}`
      }
    };
  };

  useEffect(() => {
    if (user) {
      fetchTasks();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchTasks = async () => {
    try {
      const response = await axios.get(TASKS_API, getAuthConfig());
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      if (error.response?.status === 401) {
        handleLogout();
      }
    }
  };

  const addTask = async (taskData) => {
    try {
      await axios.post(TASKS_API, taskData, getAuthConfig());
      fetchTasks();
    } catch (error) {
      console.error('Error adding task:', error);
      if (error.response?.status === 401) {
        handleLogout();
      }
    }
  };

  const toggleComplete = async (id) => {
    try {
      await axios.put(`${TASKS_API}/${id}`, {}, getAuthConfig());
      fetchTasks();
    } catch (error) {
      console.error('Error updating task:', error);
      if (error.response?.status === 401) {
        handleLogout();
      }
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`${TASKS_API}/${id}`, getAuthConfig());
      fetchTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
      if (error.response?.status === 401) {
        handleLogout();
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const completed = tasks.filter(task => task.isCompleted).length;

  return (
    <div className="planner">
      <aside className="rail">
        <div className="brand">
          <BookOpenCheck size={34} aria-hidden="true" />
          <span>Smart Study Planner</span>
        </div>
        <nav aria-label="Study tools">
          {tools.map(([id, label, Icon]) => (
            <button key={id} className="study-link" aria-pressed={activeTab === id}
              onClick={() => {
                setActiveTab(id);
                if (id === 'timer') setSelectedDate(null);
              }}>
              <Icon size={20} aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>
        <div className="account">
          {process.env.REACT_APP_DEMO === 'true' ? 'Demo · Saved in this browser' : (
            <><strong>{user?.name || 'Student'}</strong><button className="btn btn-link" onClick={handleLogout}><LogOut /> Log out</button></>
          )}
        </div>
      </aside>
      <main className="workspace" key={activeTab}>
        <header className="page-heading">
          <h1>{activeTab === 'tasks' ? 'My week' : tools.find(([id]) => id === activeTab)[1]}</h1>
          {activeTab === 'tasks' && tasks.length > 0 && (
            <div className="completion">
              {completed} of {tasks.length} tasks complete
              <progress aria-label="Tasks completed" value={completed} max={tasks.length} />
            </div>
          )}
        </header>
      {/* TAB CONTENT: TASKS */}
      {activeTab === 'tasks' && (
        <div>
          {/* Overdue/Due Today Alerts */}
          <Alerts tasks={tasks} />

          <div className="week-layout">
            <div className="composer">
              <h4 className="text-white mb-3">New task</h4>
              <TaskForm onAddTask={addTask} />
            </div>
            <div className="schedule">
              <div className="mb-4">
                <WeeklyCalendar
                  tasks={tasks}
                  selectedDate={selectedDate}
                  onSelectDay={(day) => {
                    if (selectedDate && new Date(selectedDate).getTime() === day.getTime()) {
                      setSelectedDate(null);
                    } else {
                      setSelectedDate(day);
                    }
                  }}
                />
              </div>

              <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
                <h4 className="text-white m-0">
                  {selectedDate
                    ? `Agenda: ${new Date(selectedDate).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}`
                    : 'Agenda'
                  }
                </h4>
                {selectedDate && (
                  <button
                    className="btn btn-sm btn-outline-secondary rounded-pill py-1 px-3"
                    onClick={() => setSelectedDate(null)}
                    style={{ fontSize: '0.75rem' }}
                  >
                    Show All
                  </button>
                )}
              </div>
              <TaskList tasks={getFilteredTasks()} onToggle={toggleComplete} onDelete={deleteTask} />
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: QUIZZES */}
      {activeTab === 'quizzes' && (
        <div className="glass-panel p-4">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h3 className="text-white m-0">Quiz library</h3>
            <button
              className="btn btn-primary-custom"
              onClick={() => setShowQuizCreator(!showQuizCreator)}
            >
              {showQuizCreator ? 'View quizzes' : <><Plus /> Create quiz</>}
            </button>
          </div>

          {showQuizCreator ? (
            <QuizCreator
              getAuthConfig={getAuthConfig}
              onQuizCreated={() => {
                setShowQuizCreator(false);
              }}
            />
          ) : (
            <QuizList getAuthConfig={getAuthConfig} />
          )}
        </div>
      )}

      {/* TAB CONTENT: FLASHCARDS */}
      {activeTab === 'flashcards' && (
        <div className="glass-panel p-4">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h3 className="text-white m-0">Card library</h3>
            <button
              className="btn btn-primary-custom"
              onClick={() => setShowCardCreator(!showCardCreator)}
            >
              {showCardCreator ? 'View cards' : <><Plus /> Create card</>}
            </button>
          </div>

          {showCardCreator ? (
            <FlashcardCreator
              getAuthConfig={getAuthConfig}
              onCardCreated={() => {
                setShowCardCreator(false);
              }}
            />
          ) : (
            <FlashcardList getAuthConfig={getAuthConfig} />
          )}
        </div>
      )}

      {/* TAB CONTENT: NOTEBOOK */}
      {activeTab === 'notebook' && (
        <Notebook getAuthConfig={getAuthConfig} />
      )}

      {/* TAB CONTENT: FOCUS TIMER */}
      {activeTab === 'timer' && (
        <div className="row justify-content-center">
          <div className="col-lg-6 col-md-8">

            <PomodoroTimer />
          </div>
        </div>
      )}
      </main>
    </div>
  );
}

export default Dashboard;