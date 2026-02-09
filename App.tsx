
import React, { useState, useEffect, useCallback } from 'react';
import { User, DiaryEntry, Theme } from './types';
import { AuthScreen } from './components/AuthScreen';
import { DiaryDashboard } from './components/DiaryDashboard';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [theme, setTheme] = useState<Theme>(Theme.LIGHT);

  // Initialize theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    if (savedTheme) {
      setTheme(savedTheme);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme(Theme.DARK);
    }
  }, []);

  useEffect(() => {
    if (theme === Theme.DARK) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const handleLogin = (username: string) => {
    setCurrentUser(username);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const toggleTheme = () => {
    setTheme(prev => prev === Theme.LIGHT ? Theme.DARK : Theme.LIGHT);
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${theme === Theme.DARK ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {!currentUser ? (
        <AuthScreen onLogin={handleLogin} theme={theme} />
      ) : (
        <DiaryDashboard 
          username={currentUser} 
          theme={theme} 
          onLogout={handleLogout} 
          toggleTheme={toggleTheme} 
        />
      )}
    </div>
  );
};

export default App;
