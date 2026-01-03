
import React from 'react';
import { NoteCategory } from '../types';
import { CATEGORY_ICONS } from '../constants';

interface SidebarProps {
  selectedCategory: NoteCategory;
  onSelectCategory: (category: NoteCategory) => void;
  onOpenSettings: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ selectedCategory, onSelectCategory, onOpenSettings }) => {
  return (
    <aside className="w-80 hidden md:flex flex-col h-screen sticky top-0 bg-[#eef2f6] dark:bg-[#1f2125] p-6 z-20 transition-colors duration-300">
      
      {/* 3D Brand Logo */}
      <div className="flex items-center gap-4 mb-10 px-2 mt-2">
        <div className="relative w-12 h-12">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-[6px_6px_12px_rgba(163,177,198,0.6),-6px_-6px_12px_rgba(255,255,255,0.5)] dark:shadow-[4px_4px_8px_#0b0d0f,-4px_-4px_8px_#292d33] transform rotate-6"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-white text-2xl font-black z-10">
            T
            </div>
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-gray-800 dark:text-gray-100 leading-none font-display drop-shadow-sm">Tidy Notes</h1>
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-1 ml-0.5">Workspace</p>
        </div>
      </div>

      <nav className="flex-1 flex flex-col space-y-4 overflow-y-auto py-2">
        <h2 className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-1 px-4">Collections</h2>
        {Object.values(NoteCategory)
          .filter(cat => cat !== NoteCategory.TRASH)
          .map(cat => (
          <button
            key={cat}
            onClick={() => onSelectCategory(cat)}
            className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 font-bold text-sm relative group
            ${
              selectedCategory === cat 
                ? 'text-indigo-600 dark:text-indigo-400 shadow-neu-pressed dark:shadow-neu-dark-pressed bg-[#eef2f6] dark:bg-[#1f2125]' 
                : 'text-gray-500 dark:text-gray-400 bg-[#eef2f6] dark:bg-[#1f2125] shadow-neu-flat dark:shadow-neu-dark-flat hover:transform hover:-translate-y-0.5 active:shadow-neu-pressed dark:active:shadow-neu-dark-pressed'
            }`}
          >
            <span className={`transition-all duration-300 ${selectedCategory === cat ? 'scale-110 drop-shadow-md text-indigo-500' : 'grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100'}`}>
              {CATEGORY_ICONS[cat]}
            </span>
            <span className="relative z-10">{cat}</span>
            
            {/* Active Indicator Light */}
            {selectedCategory === cat && (
              <div className="absolute right-4 w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.8)]" />
            )}
          </button>
        ))}

        <div className="pt-8 mt-auto">
          <h2 className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-4 px-4">Storage</h2>
          
          <button
            onClick={() => onSelectCategory(NoteCategory.TRASH)}
            className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 font-bold text-sm relative group
            ${
              selectedCategory === NoteCategory.TRASH 
                ? 'text-red-500 dark:text-red-400 shadow-neu-pressed dark:shadow-neu-dark-pressed' 
                : 'text-gray-500 dark:text-gray-400 shadow-neu-flat dark:shadow-neu-dark-flat hover:transform hover:-translate-y-0.5 active:shadow-neu-pressed dark:active:shadow-neu-dark-pressed'
            }`}
          >
            <span className={`transition-transform duration-300 ${selectedCategory === NoteCategory.TRASH ? 'text-red-500' : ''}`}>
              {CATEGORY_ICONS[NoteCategory.TRASH]}
            </span>
            Trash Bin
          </button>

          {/* 3D Progress Bar */}
          <div className="mt-8 px-5 py-5 rounded-3xl shadow-neu-pressed dark:shadow-neu-dark-pressed bg-transparent">
             <div className="flex justify-between items-center mb-3">
               <span className="text-xs font-bold text-gray-600 dark:text-gray-300">Cloud Sync</span>
               <span className="text-[10px] px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full font-bold shadow-sm">ON</span>
             </div>
             <div className="w-full h-2.5 bg-gray-200 dark:bg-[#1a1d21] rounded-full overflow-hidden shadow-inner">
                <div className="w-3/4 h-full bg-gradient-to-r from-indigo-400 to-purple-500 rounded-full shadow-[0_0_10px_rgba(129,140,248,0.5)]" />
             </div>
             <p className="text-[10px] text-gray-400 mt-3 font-semibold text-center uppercase tracking-wide">Syncing...</p>
          </div>
        </div>
      </nav>

      <div className="pt-6">
        <button 
          onClick={onOpenSettings}
          className="flex items-center justify-center gap-3 w-full px-4 py-4 text-gray-500 dark:text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-400 rounded-2xl shadow-neu-flat dark:shadow-neu-dark-flat hover:shadow-neu-pressed dark:hover:shadow-neu-dark-pressed transition-all duration-300 text-sm font-bold active:scale-[0.98]"
        >
          <span className="text-xl">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </span> 
          <span>Preferences</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
