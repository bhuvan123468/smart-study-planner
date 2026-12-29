import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // 1. Add a loading state

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        if (parsed && parsed.token) {
          setUser(parsed);
        } else {
          localStorage.removeItem('user');
          setUser(null);
        }
      } catch (err) {
        localStorage.removeItem('user');
        setUser(null);
      }
    }
    setLoading(false); // 2. Tell the app we are done checking
  }, []);

  const saveUser = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    // 3. Pass the loading state out to the app
    <AuthContext.Provider value={{ user, saveUser, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};