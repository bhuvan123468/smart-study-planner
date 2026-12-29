import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';

// Import our Pages
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext); // Bring in loading
  
  // If we are still checking local storage, show a blank screen or spinner
  if (loading) {
    return <div>Loading...</div>; 
  }
  
  // Once loading is done, THEN decide whether to kick them out
  return user ? children : <Navigate to="/login" />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route 
        path="/" 
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } 
      />
    </Routes>
  );
}

function App() {
  if (process.env.REACT_APP_DEMO === 'true') {
    const user = { name: 'Demo | Saved in this browser', token: 'demo' };
    return (
      <AuthContext.Provider value={{ user }}>
        <Router><Dashboard /></Router>
      </AuthContext.Provider>
    );
  }
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
