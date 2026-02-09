
import React, { useState } from 'react';
import { Button } from './Button';
import { Theme } from '../types';

interface AuthScreenProps {
  onLogin: (username: string) => void;
  theme: Theme;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, theme }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const hashPassword = (pwd: string) => {
    // In a real app, this would be server-side. For this demo, we'll use a simple mock hash.
    return btoa(pwd); 
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
      setError('Please enter both username and password.');
      return;
    }

    const usersStr = localStorage.getItem('users') || '{}';
    const users = JSON.parse(usersStr);

    if (isLogin) {
      if (users[username] === hashPassword(password)) {
        onLogin(username);
      } else {
        setError('Invalid username or password.');
      }
    } else {
      if (users[username]) {
        setError('Username already exists.');
      } else {
        users[username] = hashPassword(password);
        localStorage.setItem('users', JSON.stringify(users));
        setIsLogin(true);
        setError('');
        alert('Account created! Please sign in.');
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6">
      <div className="w-full max-w-md bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 transition-all">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-200">
            <i className="fa-solid fa-book-heart text-2xl text-white"></i>
          </div>
          <h1 className="text-3xl font-bold font-serif mb-2">Emotional Diary</h1>
          <p className="text-slate-500 dark:text-slate-400">Your safe space for thoughts and feelings.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Username</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              placeholder="Enter your username"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-rose-500 text-sm">{error}</p>}

          <Button type="submit" className="w-full py-3 text-lg mt-4">
            {isLogin ? 'Sign In' : 'Create Account'}
          </Button>
        </form>

        <div className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
          >
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </div>

        <div className="mt-12 text-center text-xs opacity-50">
          Powered by Three Idiot Team
        </div>
      </div>
    </div>
  );
};
