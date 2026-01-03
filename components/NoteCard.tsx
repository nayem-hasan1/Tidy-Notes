
import React from 'react';
import { Note, ViewMode } from '../types';
import { NOTE_COLORS } from '../constants';

interface NoteCardProps {
  note: Note;
  viewMode: ViewMode;
  onClick: () => void;
  onTogglePin: (e: React.MouseEvent) => void;
}

const NoteCard: React.FC<NoteCardProps> = ({ note, viewMode, onClick, onTogglePin }) => {
  const colorScheme = NOTE_COLORS.find(c => c.name === note.color) || NOTE_COLORS[0];

  const cardClasses = `
    relative group cursor-pointer transition-all duration-500 ease-out transform perspective-1000
    ${colorScheme.bg} border-t border-l ${colorScheme.border} rounded-3xl overflow-hidden
    shadow-[8px_8px_16px_rgba(163,177,198,0.4),-8px_-8px_16px_rgba(255,255,255,0.6)] 
    dark:shadow-[6px_6px_12px_#0b0d0f,-6px_-6px_12px_#292d33]
    hover:scale-[1.02] hover:-translate-y-2 hover:shadow-[12px_12px_24px_rgba(163,177,198,0.5),-12px_-12px_24px_rgba(255,255,255,0.7)]
    dark:hover:shadow-[10px_10px_20px_#0b0d0f,-10px_-10px_20px_#292d33]
    ${viewMode === 'list' ? 'flex items-center p-5' : 'flex flex-col p-6'}
    ${viewMode === 'compact' ? 'h-36' : ''}
  `;

  return (
    <div className={cardClasses} onClick={onClick}>
      {/* 3D Pin Button */}
      <button 
        onClick={onTogglePin}
        className={`absolute top-4 right-4 z-10 p-2 rounded-full transition-all duration-300 ${
          note.isPinned 
            ? 'bg-yellow-100 text-yellow-600 shadow-neu-pressed' 
            : 'text-gray-300 dark:text-gray-600 opacity-0 group-hover:opacity-100 hover:text-indigo-500 hover:bg-white/50 hover:shadow-neu-flat'
        }`}
      >
        <svg className={`w-5 h-5 ${note.isPinned ? 'fill-current' : 'fill-none stroke-current stroke-2'}`} viewBox="0 0 24 24">
          <path d="M16 9V4l1 0V2H7v2h1v5L6 11v2h5v7l1 1 1-1v-7h5v-2L16 9z" />
        </svg>
      </button>

      {viewMode !== 'list' && note.images.length > 0 && (
        <div className="mb-4 rounded-2xl overflow-hidden h-36 w-full shadow-inner border border-black/5 dark:border-white/5 relative">
          <div className="absolute inset-0 shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)] pointer-events-none z-10"></div>
          <img src={note.images[0].url} alt="Note thumbnail" className="w-full h-full object-cover" />
        </div>
      )}

      <div className={`flex-1 min-w-0 ${viewMode === 'list' ? 'mr-12' : ''}`}>
        <h3 className={`font-black tracking-tight truncate mb-2 text-xl ${colorScheme.text} drop-shadow-sm`}>
          {note.title || 'Untitled Note'}
        </h3>
        <p className={`text-sm font-medium leading-relaxed opacity-80 ${colorScheme.text} line-clamp-${viewMode === 'compact' ? '2' : '4'} break-words whitespace-pre-wrap`}>
          {note.content || 'No content...'}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 items-center">
        {/* Chips as pressed-in elements */}
        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 shadow-neu-pressed dark:shadow-neu-dark-pressed bg-transparent px-3 py-1 rounded-full">
          {note.category}
        </span>
        
        {note.reminder && (
          <span className={`text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-neu-pressed dark:shadow-neu-dark-pressed ${new Date(note.reminder) < new Date() ? 'text-red-500 bg-red-50/50 dark:bg-red-900/20' : 'text-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20'}`}>
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {new Date(note.reminder).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </span>
        )}

        {note.tags.slice(0, 2).map(tag => (
          <span key={tag} className="text-[10px] font-bold text-indigo-500/80 dark:text-indigo-300/80 px-2 py-1">
            #{tag}
          </span>
        ))}
        
        <div className="ml-auto flex gap-2 text-gray-400 dark:text-gray-500">
            {note.voiceMemos.length > 0 && (
               <svg className="w-4 h-4 drop-shadow-sm" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                 <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
               </svg>
            )}
            {note.drawing && (
                <svg className="w-4 h-4 drop-shadow-sm" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
            )}
        </div>
      </div>
      
      <div className="absolute bottom-4 right-4 text-[9px] text-gray-400/80 font-bold uppercase tracking-widest">
        {new Date(note.updatedAt).toLocaleDateString()}
      </div>
    </div>
  );
};

export default NoteCard;
