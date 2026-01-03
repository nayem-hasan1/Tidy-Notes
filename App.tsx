
import React, { useState, useEffect, useMemo } from 'react';
import { Note, NoteCategory, ViewMode } from './types';
import Sidebar from './components/Sidebar';
import NoteCard from './components/NoteCard';
import NoteEditor from './components/NoteEditor';
import { NOTE_COLORS, CATEGORY_ICONS } from './constants';

const LOCAL_STORAGE_KEY = 'tidy_notes_data';
const THEME_STORAGE_KEY = 'tidy_notes_theme';

const App: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<NoteCategory>(NoteCategory.ALL);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showEmptyTrashConfirm, setShowEmptyTrashConfirm] = useState(false);

  // Initialize Theme
  useEffect(() => {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // Toggle Theme Function
  const toggleTheme = () => {
    setIsDarkMode(prev => {
      const newMode = !prev;
      if (newMode) {
        document.documentElement.classList.add('dark');
        localStorage.setItem(THEME_STORAGE_KEY, 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem(THEME_STORAGE_KEY, 'light');
      }
      return newMode;
    });
  };

  // Initialize from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        setNotes(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load notes", e);
      }
    } else {
      // Demo notes
      setNotes([
        {
          id: '1',
          title: 'Welcome to Tidy Notes! 🚀',
          content: 'Keep your thoughts organized with colors, AI, voice notes and more. Click me to explore the features!',
          category: NoteCategory.IDEAS,
          tags: ['welcome', 'guide'],
          color: 'Soft Yellow',
          updatedAt: Date.now(),
          isPinned: true,
          images: [],
          voiceMemos: []
        }
      ]);
    }
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return notes
      .filter(note => {
        if (selectedCategory === NoteCategory.TRASH) {
          return note.isTrashed === true;
        }
        if (note.isTrashed) return false;

        const matchesCategory = selectedCategory === NoteCategory.ALL || note.category === selectedCategory;
        const matchesSearch = note.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              note.content.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return b.updatedAt - a.updatedAt;
      });
  }, [notes, selectedCategory, searchQuery]);

  const handleCreateNote = () => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: '',
      content: '',
      category: selectedCategory === NoteCategory.ALL || selectedCategory === NoteCategory.TRASH ? NoteCategory.PERSONAL : selectedCategory,
      tags: [],
      color: 'Default',
      updatedAt: Date.now(),
      isPinned: false,
      images: [],
      voiceMemos: [],
      isTrashed: false
    };
    setEditingNote(newNote);
  };

  const handleSaveNote = (updatedNote: Note) => {
    setNotes(prev => {
      const exists = prev.find(n => n.id === updatedNote.id);
      if (exists) {
        return prev.map(n => n.id === updatedNote.id ? { ...updatedNote, updatedAt: Date.now() } : n);
      } else {
        return [...prev, { ...updatedNote, updatedAt: Date.now() }];
      }
    });
    setEditingNote(null);
  };

  const handleMoveToTrash = (id: string) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, isTrashed: true, isPinned: false } : n));
    setEditingNote(null);
  };

  const handleRestoreNote = (id: string) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, isTrashed: false } : n));
    setEditingNote(null);
  };

  const handlePermanentDelete = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    setEditingNote(null);
  };
  
  const handleEmptyTrash = () => {
    setShowEmptyTrashConfirm(true);
  };

  const confirmEmptyTrash = () => {
    setNotes(prev => prev.filter(n => !n.isTrashed));
    setShowEmptyTrashConfirm(false);
  };

  const handleTogglePin = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setNotes(prev => prev.map(n => n.id === id ? { ...n, isPinned: !n.isPinned } : n));
  };

  return (
    <div className="flex min-h-screen bg-[#eef2f6] dark:bg-[#1f2125] transition-colors duration-300">
      <Sidebar 
        selectedCategory={selectedCategory} 
        onSelectCategory={setSelectedCategory} 
        onOpenSettings={() => setShowSettings(true)}
      />

      <main className="flex-1 flex flex-col min-w-0 pb-28 md:pb-0 relative overflow-hidden">
        {/* Background Decor */}
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 blur-3xl rounded-full pointer-events-none"></div>

        {/* Sticky Header */}
        <div className="flex flex-col md:sticky md:top-0 md:z-30 bg-[#eef2f6]/80 dark:bg-[#1f2125]/80 backdrop-blur-xl transition-colors">
          
          <div className="px-6 pt-6 pb-2 md:px-8 md:pt-8 md:pb-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className={`text-3xl md:text-4xl font-black tracking-tight font-display drop-shadow-sm ${selectedCategory === NoteCategory.TRASH ? 'text-red-500' : 'text-gray-800 dark:text-white'}`}>
                    {selectedCategory === NoteCategory.ALL ? 'My Notepad' : selectedCategory}
                  </h2>
                  {selectedCategory === NoteCategory.TRASH && (
                    <span className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full text-xs font-bold uppercase tracking-wider shadow-inner">
                      Trash Bin
                    </span>
                  )}
                </div>
                <p className="text-gray-500 dark:text-gray-400 text-sm font-bold mt-2 ml-1">
                  You have {filteredNotes.length} notes
                </p>
              </div>
              
              <div className="flex items-center gap-4">
                {/* Neumorphic Toggle Switch */}
                <div className="flex p-1.5 bg-[#eef2f6] dark:bg-[#1f2125] shadow-neu-pressed dark:shadow-neu-dark-pressed rounded-2xl">
                  <button 
                    onClick={() => setViewMode('grid')}
                    className={`p-3 rounded-xl transition-all duration-300 ${viewMode === 'grid' ? 'text-indigo-500 shadow-neu-flat dark:shadow-neu-dark-flat bg-[#eef2f6] dark:bg-[#1f2125]' : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                  </button>
                  <button 
                    onClick={() => setViewMode('list')}
                    className={`p-3 rounded-xl transition-all duration-300 ${viewMode === 'list' ? 'text-indigo-500 shadow-neu-flat dark:shadow-neu-dark-flat bg-[#eef2f6] dark:bg-[#1f2125]' : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h16" /></svg>
                  </button>
                </div>

                {selectedCategory === NoteCategory.TRASH ? (
                  <button 
                    onClick={handleEmptyTrash}
                    disabled={filteredNotes.length === 0}
                    className="flex items-center gap-2 px-6 py-4 bg-[#eef2f6] dark:bg-[#1f2125] text-red-500 font-bold rounded-2xl shadow-neu-flat dark:shadow-neu-dark-flat hover:text-red-600 hover:shadow-neu-pressed dark:hover:shadow-neu-dark-pressed transition-all active:scale-[0.98] disabled:opacity-50"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    <span className="hidden sm:inline">Empty Trash</span>
                  </button>
                ) : (
                  <button 
                    onClick={handleCreateNote}
                    className="hidden md:flex items-center gap-2 px-8 py-4 bg-indigo-500 text-white rounded-2xl font-bold shadow-[6px_6px_12px_rgba(99,102,241,0.4),-6px_-6px_12px_rgba(255,255,255,0.5)] hover:transform hover:-translate-y-1 hover:shadow-lg active:shadow-[inset_4px_4px_8px_rgba(0,0,0,0.2)] transition-all"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
                    Add Note
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Search Bar - Pressed In */}
          <div className="px-6 pb-6 pt-2 md:px-8 md:pb-8">
            <div className="relative group max-w-2xl">
              <span className="absolute inset-y-0 left-5 flex items-center text-gray-400 group-focus-within:text-indigo-500 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </span>
              <input 
                type="text" 
                placeholder="Search by title, content or tags..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-14 pr-6 py-4 bg-[#eef2f6] dark:bg-[#1a1d21] rounded-2xl shadow-neu-pressed dark:shadow-neu-dark-pressed focus:outline-none focus:ring-0 transition-all font-bold text-gray-700 dark:text-gray-200 placeholder-gray-400"
              />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 px-6 md:px-8 pb-10">
          {filteredNotes.length > 0 ? (
            <div className={`
              ${viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8' : 'flex flex-col gap-6'}
            `}>
              {filteredNotes.map(note => (
                <NoteCard 
                  key={note.id} 
                  note={note} 
                  viewMode={viewMode}
                  onClick={() => setEditingNote(note)}
                  onTogglePin={(e) => handleTogglePin(e, note.id)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-32 h-32 bg-[#eef2f6] dark:bg-[#1f2125] rounded-full flex items-center justify-center mb-8 shadow-neu-flat dark:shadow-neu-dark-flat text-gray-300 dark:text-gray-600">
                 {selectedCategory === NoteCategory.TRASH ? (
                    <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                 ) : (
                    <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                 )}
              </div>
              <h3 className="text-2xl font-black text-gray-800 dark:text-white mb-2">
                {selectedCategory === NoteCategory.TRASH ? 'Trash is empty' : 'No notes found'}
              </h3>
              <p className="text-gray-500 font-medium">
                {selectedCategory === NoteCategory.TRASH ? 'Items moved to trash will appear here.' : 'Create a new note to get started!'}
              </p>
              
              {selectedCategory !== NoteCategory.TRASH && (
                <button 
                  onClick={handleCreateNote}
                  className="mt-8 px-10 py-4 bg-[#eef2f6] dark:bg-[#1f2125] text-indigo-500 font-bold rounded-2xl shadow-neu-flat dark:shadow-neu-dark-flat hover:shadow-neu-pressed dark:hover:shadow-neu-dark-pressed transition-all active:scale-95"
                >
                  Create First Note
                </button>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation - Glassmorphism */}
      <div className="md:hidden fixed bottom-6 left-4 right-4 bg-[#eef2f6]/90 dark:bg-[#1f2125]/90 backdrop-blur-xl border border-white/20 rounded-3xl shadow-[0_10px_30px_rgba(0,0,0,0.1)] z-40 p-2">
        <div className="flex justify-between items-center px-2">
          <button 
            onClick={() => setSelectedCategory(NoteCategory.ALL)} 
            className={`flex flex-col items-center p-3 rounded-2xl w-16 transition-all ${selectedCategory === NoteCategory.ALL ? 'text-indigo-500 shadow-neu-pressed dark:shadow-neu-dark-pressed' : 'text-gray-400'}`}
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </button>
          
          <button 
             onClick={() => setSelectedCategory(NoteCategory.TODO)}
             className={`flex flex-col items-center p-3 rounded-2xl w-16 transition-all ${selectedCategory === NoteCategory.TODO ? 'text-indigo-500 shadow-neu-pressed dark:shadow-neu-dark-pressed' : 'text-gray-400'}`}
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>

          {/* Floating Sphere FAB */}
          <div className="relative -top-8">
            <button 
                onClick={handleCreateNote}
                className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-full shadow-[0_10px_20px_rgba(99,102,241,0.4)] active:scale-90 transition-transform border-4 border-[#eef2f6] dark:border-[#1f2125]"
            >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
            </button>
          </div>

          <button 
             onClick={() => setSelectedCategory(NoteCategory.TRASH)}
             className={`flex flex-col items-center p-3 rounded-2xl w-16 transition-all ${selectedCategory === NoteCategory.TRASH ? 'text-red-500 shadow-neu-pressed dark:shadow-neu-dark-pressed' : 'text-gray-400'}`}
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>

          <button 
            onClick={() => setShowSettings(true)}
            className="flex flex-col items-center p-3 rounded-2xl w-16 text-gray-400"
          >
             <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                 <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                 <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Editor Modal */}
      {editingNote && (
        <NoteEditor 
          note={editingNote} 
          onSave={handleSaveNote} 
          onDelete={editingNote.isTrashed ? handlePermanentDelete : handleMoveToTrash}
          onRestore={handleRestoreNote}
          onClose={() => setEditingNote(null)}
        />
      )}

      {/* Settings Modal - Neumorphic Card */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#eef2f6]/60 dark:bg-[#1f2125]/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
           <div className="bg-[#eef2f6] dark:bg-[#1a1d21] rounded-[2rem] w-full max-w-md p-8 shadow-2xl border border-white/50 dark:border-white/5">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black text-gray-800 dark:text-white">Settings</h2>
                <button onClick={() => setShowSettings(false)} className="w-10 h-10 rounded-xl bg-[#eef2f6] dark:bg-[#1f2125] shadow-neu-flat dark:shadow-neu-dark-flat flex items-center justify-center text-gray-500 hover:text-indigo-500 active:shadow-neu-pressed dark:active:shadow-neu-dark-pressed transition-all">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              
              <div className="space-y-6">
                {/* Theme Toggle */}
                <div className="p-4 rounded-2xl shadow-neu-flat dark:shadow-neu-dark-flat flex items-center justify-between bg-[#eef2f6] dark:bg-[#1f2125]">
                   <div className="flex items-center gap-4">
                     <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-neu-pressed dark:shadow-neu-dark-pressed ${isDarkMode ? 'text-indigo-400' : 'text-yellow-500'}`}>
                        {isDarkMode ? (
                          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                          </svg>
                        ) : (
                          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                             <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                          </svg>
                        )}
                     </div>
                     <div>
                       <p className="font-bold text-gray-800 dark:text-gray-100">Appearance</p>
                       <p className="text-xs font-bold text-gray-400">{isDarkMode ? 'Dark Mode' : 'Light Mode'}</p>
                     </div>
                   </div>
                   <button 
                     onClick={toggleTheme}
                     className={`w-14 h-8 rounded-full transition-colors flex items-center px-1 shadow-neu-pressed dark:shadow-neu-dark-pressed ${isDarkMode ? 'bg-indigo-500' : 'bg-gray-200'}`}
                   >
                     <span
                       className={`w-6 h-6 rounded-full bg-white shadow-md transform transition-transform ${isDarkMode ? 'translate-x-6' : 'translate-x-0'}`}
                     />
                   </button>
                </div>

                {/* Data Management */}
                <div className="p-4 rounded-2xl shadow-neu-flat dark:shadow-neu-dark-flat bg-[#eef2f6] dark:bg-[#1f2125]">
                   <div className="flex items-center gap-4 mb-4">
                     <div className="w-12 h-12 rounded-full shadow-neu-pressed dark:shadow-neu-dark-pressed text-red-500 flex items-center justify-center">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                           <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                     </div>
                     <div>
                        <p className="font-bold text-gray-800 dark:text-gray-100">Data Management</p>
                        <p className="text-xs font-bold text-gray-400">Manage your local data</p>
                     </div>
                   </div>
                   <button 
                     onClick={() => {
                       if(window.confirm("Delete ALL notes? This cannot be undone.")) {
                         setNotes([]);
                         setShowSettings(false);
                       }
                     }}
                     className="w-full py-3 bg-[#eef2f6] dark:bg-[#1f2125] text-red-500 font-bold rounded-xl shadow-neu-flat dark:shadow-neu-dark-flat hover:text-red-600 hover:shadow-neu-pressed dark:hover:shadow-neu-dark-pressed transition-all active:scale-95 text-sm"
                   >
                     Clear All Notes
                   </button>
                </div>
              </div>

              <div className="mt-8 text-center">
                <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">
                   Neumorphic Design v2.0
                </p>
              </div>
           </div>
        </div>
      )}

      {/* Empty Trash Confirmation Modal */}
      {showEmptyTrashConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#eef2f6]/60 dark:bg-[#1f2125]/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
           <div className="bg-[#eef2f6] dark:bg-[#1a1d21] rounded-[2.5rem] w-full max-w-sm p-8 shadow-2xl flex flex-col items-center text-center border border-white/50 dark:border-white/5">
              <div className="w-20 h-20 rounded-full shadow-neu-pressed dark:shadow-neu-dark-pressed text-red-500 flex items-center justify-center mb-6">
                 <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                 </svg>
              </div>
              <h3 className="text-xl font-black text-gray-800 dark:text-white mb-2">Empty Trash?</h3>
              <p className="text-sm font-bold text-gray-400 mb-8 px-4">
                Are you sure you want to permanently delete all items in the Trash?
              </p>
              <div className="flex gap-4 w-full">
                <button 
                   onClick={() => setShowEmptyTrashConfirm(false)}
                   className="flex-1 py-4 bg-[#eef2f6] dark:bg-[#1f2125] text-gray-600 dark:text-gray-300 font-bold rounded-2xl shadow-neu-flat dark:shadow-neu-dark-flat hover:shadow-neu-pressed dark:hover:shadow-neu-dark-pressed transition-all"
                >
                   Cancel
                </button>
                <button 
                   onClick={confirmEmptyTrash}
                   className="flex-1 py-4 bg-red-500 text-white font-bold rounded-2xl shadow-[6px_6px_12px_rgba(239,68,68,0.4),-6px_-6px_12px_rgba(255,255,255,0.5)] active:scale-95 transition-all"
                >
                   Delete
                </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default App;
