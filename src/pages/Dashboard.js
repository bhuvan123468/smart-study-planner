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

  return (
    <div className="container py-5">
      {/* Header Banner */}
      <div className="glass-panel welcome-banner mb-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
        <div>
          <h1 className="text-white mb-1">Smart Study Planner</h1>
          <p className="text-secondary m-0">Boost your academic performance with tasks, alerts, quizzes, and flashcards.</p>
        </div>
        <div className="d-flex align-items-center gap-4 flex-wrap">


          <div className="text-md-end">
            <span className="text-secondary small d-block">Log in as</span>
            <span className="fw-bold text-white">{user?.name || 'Student'}</span>
          </div>
          <button hidden={process.env.REACT_APP_DEMO === 'true'} className="btn btn-outline-danger btn-sm px-3 rounded-pill" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* Tab Switchers */}
      <div className="custom-nav-tabs">
        <button 
          className={`custom-nav-link ${activeTab === 'tasks' ? 'active' : ''}`}
          onClick={() => setActiveTab('tasks')}
        >
          Tasks
        </button>
        <button 
          className={`custom-nav-link ${activeTab === 'quizzes' ? 'active' : ''}`}
          onClick={() => setActiveTab('quizzes')}
        >
          Quizzes
        </button>
        <button 
          className={`custom-nav-link ${activeTab === 'flashcards' ? 'active' : ''}`}
          onClick={() => setActiveTab('flashcards')}
        >
          Flashcards
        </button>
        <button 
          className={`custom-nav-link ${activeTab === 'notebook' ? 'active' : ''}`}
          onClick={() => setActiveTab('notebook')}
        >
          Notebook
        </button>
        <button 
          className={`custom-nav-link ${activeTab === 'timer' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('timer');
            setSelectedDate(null); // Clear active date filter
          }}
        >
          Focus Timer
        </button>
      </div>

      {/* TAB CONTENT: TASKS */}
      {activeTab === 'tasks' && (
        <div>
          {/* Overdue/Due Today Alerts */}
          <Alerts tasks={tasks} />

          <div className="row">
            <div className="col-lg-4 mb-4">
              <h4 className="text-white mb-3">Add Study Task</h4>
              <TaskForm onAddTask={addTask} />
            </div>
            <div className="col-lg-8">
              <div className="mb-4">
                <h4 className="text-white mb-3">Weekly Schedule</h4>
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
                    : 'Your Study Agenda'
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
            <h3 className="text-white m-0">Interactive Quizzes</h3>
            <button 
              className="btn btn-primary-custom"
              onClick={() => setShowQuizCreator(!showQuizCreator)}
            >
              {showQuizCreator ? 'VIEW ALL QUIZZES' : 'CREATE QUIZ'}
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
            <h3 className="text-white m-0">Study Flashcards</h3>
            <button 
              className="btn btn-primary-custom"
              onClick={() => setShowCardCreator(!showCardCreator)}
            >
              {showCardCreator ? 'VIEW FLASHCARDS' : 'CREATE CARD'}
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
            <h3 className="text-white mb-4 text-center">Pomodoro Focus Timer</h3>
            <PomodoroTimer />
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;