import React, { useState, useContext } from 'react';
import axios from '../api';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { saveUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await axios.post('/users/login', {
        email,
        password
      });
      
      saveUser(response.data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5 min-vh-100 d-flex align-items-center justify-content-center">
      <div className="row w-100 justify-content-center">
        <div className="col-md-8 col-lg-5">
          <div className="glass-panel p-5">
            <div className="text-center mb-5">
              <span className="fs-1 mb-2 d-block">📚</span>
              <h2 className="text-white fw-bold mb-1">Welcome Back</h2>
              <p className="text-secondary small">Access your personalized study schedule and utilities</p>
            </div>

            {error && (
              <div className="alert alert-danger border-0 text-danger bg-danger bg-opacity-10 py-3 mb-4 rounded-3 text-center">
                {error}
              </div>
            )}
            
            <form onSubmit={handleLogin}>
              <div className="mb-4">
                <label className="form-label text-secondary small fw-bold">Email Address</label>
                <input 
                  type="email" 
                  className="form-control" 
                  placeholder="e.g. name@student.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required 
                />
              </div>
              <div className="mb-5">
                <label className="form-label text-secondary small fw-bold">Password</label>
                <input 
                  type="password" 
                  className="form-control" 
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                />
              </div>
              
              <button 
                type="submit" 
                className="btn btn-primary-custom w-100 fw-bold py-2"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Sign In ➜'}
              </button>
            </form>
            
            <div className="text-center mt-4 border-top pt-4 border-secondary border-opacity-25">
              <p className="text-secondary small mb-0">
                Don't have an account? <Link to="/register" className="fw-bold text-decoration-none" style={{ color: 'var(--color-accent)' }}>Register here</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;