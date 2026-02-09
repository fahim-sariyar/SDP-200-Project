
import React, { useState, useEffect } from 'react';
import { DiaryEntry, Theme } from '../types';
import { ICONS, EMOJIS } from '../constants';
import { Button } from './Button';
import { getEmotionalInsight } from '../services/geminiService';

interface DiaryDashboardProps {
  username: string;
  theme: Theme;
  onLogout: () => void;
  toggleTheme: () => void;
}

export const DiaryDashboard: React.FC<DiaryDashboardProps> = ({ 
  username, 
  theme, 
  onLogout, 
  toggleTheme 
}) => {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [currentEntry, setCurrentEntry] = useState<Partial<DiaryEntry>>({
    title: '',
    content: '',
    date: new Date().toISOString().split('T')[0],
    emoji: '😊'
  });
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Load entries for user
  useEffect(() => {
    const savedEntries = localStorage.getItem(`entries_${username}`);
    if (savedEntries) {
      setEntries(JSON.parse(savedEntries));
    }
  }, [username]);

  // Save entries to storage when changed
  useEffect(() => {
    localStorage.setItem(`entries_${username}`, JSON.stringify(entries));
  }, [entries, username]);

  const handleSave = async () => {
    if (!currentEntry.title || !currentEntry.content) {
      alert('Please provide a title and content for your entry.');
      return;
    }

    setIsSaving(true);
    setIsAnalyzing(true);

    // Get AI Insight
    const insight = await getEmotionalInsight(currentEntry.content!, currentEntry.title!);

    const newEntry: DiaryEntry = {
      id: selectedEntryId || Date.now().toString(),
      title: currentEntry.title!,
      content: currentEntry.content!,
      date: currentEntry.date || new Date().toISOString().split('T')[0],
      emoji: currentEntry.emoji || '😊',
      timestamp: Date.now(),
      aiInsight: insight
    };

    if (selectedEntryId) {
      setEntries(prev => prev.map(e => e.id === selectedEntryId ? newEntry : e));
    } else {
      setEntries(prev => [newEntry, ...prev]);
    }

    setIsSaving(false);
    setIsAnalyzing(false);
    
    // Reset if it was a new entry
    if (!selectedEntryId) {
      handleNew();
    }
  };

  const handleNew = () => {
    setSelectedEntryId(null);
    setCurrentEntry({
      title: '',
      content: '',
      date: new Date().toISOString().split('T')[0],
      emoji: '😊'
    });
  };

  const handleLoad = (entry: DiaryEntry) => {
    setSelectedEntryId(entry.id);
    setCurrentEntry(entry);
    setShowSettings(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this entry?')) {
      setEntries(prev => prev.filter(e => e.id !== id));
      if (selectedEntryId === id) handleNew();
    }
  };

  const handleDeleteAccount = () => {
    const pwd = prompt('Enter your password to confirm deletion:');
    if (!pwd) return;

    const usersStr = localStorage.getItem('users') || '{}';
    const users = JSON.parse(usersStr);
    
    // In our mock, password is b64
    if (users[username] === btoa(pwd)) {
      if (confirm('Are you absolutely sure? This will delete all your notes forever.')) {
        delete users[username];
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.removeItem(`entries_${username}`);
        onLogout();
      }
    } else {
      alert('Incorrect password.');
    }
  };

  const filteredEntries = entries.filter(e => 
    e.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col md:flex-row h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-full md:w-80 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col h-full z-10">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-xl font-bold font-serif flex items-center gap-2">
              <span className="p-2 bg-indigo-600 rounded-lg text-white text-xs">
                <i className="fa-solid fa-book-heart"></i>
              </span>
              Diary
            </h1>
            <div className="flex gap-1">
              <Button variant="ghost" onClick={toggleTheme} className="p-2 h-10 w-10">
                {theme === Theme.LIGHT ? ICONS.Moon : ICONS.Sun}
              </Button>
              <Button variant="ghost" onClick={() => setShowSettings(!showSettings)} className="p-2 h-10 w-10">
                {ICONS.Settings}
              </Button>
            </div>
          </div>
          
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              {ICONS.Search}
            </span>
            <input 
              type="text" 
              placeholder="Search notes..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-900 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <Button 
            variant="outline" 
            className="w-full justify-start py-3 mb-4" 
            onClick={handleNew}
          >
            {ICONS.Plus} New Entry
          </Button>

          {filteredEntries.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-sm italic">
              No entries found.
            </div>
          ) : (
            filteredEntries.map(entry => (
              <button 
                key={entry.id}
                onClick={() => handleLoad(entry)}
                className={`w-full text-left p-4 rounded-xl transition-all border ${
                  selectedEntryId === entry.id 
                    ? 'bg-indigo-50 border-indigo-200 dark:bg-indigo-900/30 dark:border-indigo-700' 
                    : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-700/50'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="text-xl">{entry.emoji}</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{entry.date}</span>
                </div>
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 truncate">{entry.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">{entry.content}</p>
              </button>
            ))
          )}
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs font-bold uppercase">
              {username[0]}
            </div>
            <span className="text-sm font-medium truncate max-w-[100px]">{username}</span>
          </div>
          <Button variant="ghost" className="text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20" onClick={onLogout}>
            {ICONS.Logout}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col bg-slate-50 dark:bg-slate-900 overflow-hidden relative">
        {/* Settings Overlay */}
        {showSettings && (
          <div className="absolute inset-0 z-20 bg-slate-50/90 dark:bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-6">
            <div className="w-full max-w-md bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-700 animate-in fade-in zoom-in duration-300">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold font-serif">Settings</h2>
                <Button variant="ghost" onClick={() => setShowSettings(false)}>
                  <i className="fa-solid fa-xmark"></i>
                </Button>
              </div>
              
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-xl">
                  <div>
                    <h3 className="font-semibold">Dark Mode</h3>
                    <p className="text-xs text-slate-500">Toggle dark/light interface</p>
                  </div>
                  <Button variant="outline" onClick={toggleTheme}>
                    {theme === Theme.LIGHT ? 'Light' : 'Dark'}
                  </Button>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl space-y-4">
                  <h3 className="font-semibold text-rose-500">Danger Zone</h3>
                  <p className="text-xs text-slate-500">These actions are permanent.</p>
                  <Button variant="danger" className="w-full" onClick={handleDeleteAccount}>
                    Delete Account & Data
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Editor Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-12">
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="flex flex-col md:flex-row md:items-end gap-6">
              <div className="flex-1 space-y-2">
                <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Date</label>
                <input 
                  type="date" 
                  value={currentEntry.date}
                  onChange={(e) => setCurrentEntry(prev => ({ ...prev, date: e.target.value }))}
                  className="block w-full text-slate-600 dark:text-slate-300 bg-transparent border-none p-0 focus:ring-0 text-lg font-medium"
                />
              </div>
              <div className="flex items-center gap-2 p-2 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                {EMOJIS.map(em => (
                  <button 
                    key={em}
                    onClick={() => setCurrentEntry(prev => ({ ...prev, emoji: em }))}
                    className={`w-10 h-10 flex items-center justify-center text-xl rounded-xl transition-all ${
                      currentEntry.emoji === em ? 'bg-indigo-100 dark:bg-indigo-900 scale-110' : 'hover:bg-slate-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Title</label>
              <input 
                type="text" 
                placeholder="How was your day?"
                value={currentEntry.title}
                onChange={(e) => setCurrentEntry(prev => ({ ...prev, title: e.target.value }))}
                className="w-full text-4xl font-serif font-bold bg-transparent border-none p-0 focus:ring-0 outline-none placeholder:text-slate-300 dark:placeholder:text-slate-700"
              />
            </div>

            <div className="space-y-2 min-h-[300px]">
              <label className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Entry</label>
              <textarea 
                placeholder="Start writing..."
                value={currentEntry.content}
                onChange={(e) => setCurrentEntry(prev => ({ ...prev, content: e.target.value }))}
                className="w-full min-h-[300px] text-lg leading-relaxed bg-transparent border-none p-0 focus:ring-0 outline-none resize-none placeholder:text-slate-300 dark:placeholder:text-slate-700"
              ></textarea>
            </div>

            {/* AI Insights Section */}
            {(currentEntry.aiInsight || isAnalyzing) && (
              <div className="p-8 bg-indigo-50 dark:bg-indigo-900/20 rounded-3xl border border-indigo-100 dark:border-indigo-800/50 space-y-4 animate-in slide-in-from-bottom duration-500">
                <div className="flex items-center gap-3 text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-widest text-xs">
                  <span className="p-2 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
                    {ICONS.Brain}
                  </span>
                  AI Emotional Insight
                </div>
                {isAnalyzing ? (
                  <div className="flex items-center gap-3 text-slate-500 italic">
                    <i className="fa-solid fa-circle-notch animate-spin"></i>
                    Analyzing your reflections...
                  </div>
                ) : (
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-serif text-lg italic">
                    "{currentEntry.aiInsight}"
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Toolbar Footer */}
        <footer className="p-6 border-t border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md flex items-center justify-center gap-4 sticky bottom-0">
          <div className="max-w-3xl w-full flex flex-wrap gap-3">
            <Button 
              className="flex-1 md:flex-none md:w-48 py-3" 
              onClick={handleSave} 
              isLoading={isSaving}
            >
              {ICONS.Save} Save Entry
            </Button>
            <Button 
              variant="outline" 
              className="px-6 py-3"
              onClick={() => setCurrentEntry(prev => ({ ...prev, content: '', title: '' }))}
            >
              {ICONS.Clear} Clear
            </Button>
            {selectedEntryId && (
              <Button 
                variant="danger" 
                className="px-6 py-3 ml-auto"
                onClick={() => handleDelete(selectedEntryId)}
              >
                {ICONS.Delete} Delete
              </Button>
            )}
          </div>
        </footer>
      </main>
    </div>
  );
};
