
import React, { useState, useRef, useEffect } from 'react';
import { Note, NoteCategory, ImageData, VoiceMemo } from '../types';
import { NOTE_COLORS } from '../constants';
import DrawingCanvas from './DrawingCanvas';
import { tidyUpNote } from '../services/geminiService';

interface NoteEditorProps {
  note: Note;
  onSave: (note: Note) => void;
  onDelete: (id: string) => void;
  onRestore?: (id: string) => void;
  onClose: () => void;
}

const NoteEditor: React.FC<NoteEditorProps> = ({ note, onSave, onDelete, onRestore, onClose }) => {
  const [editedNote, setEditedNote] = useState<Note>({ ...note });
  const [showDrawing, setShowDrawing] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  // Voice Recording States
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const isTrashed = note.isTrashed;

  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const newImage: ImageData = {
          id: Date.now().toString(),
          url: event.target?.result as string
        };
        setEditedNote(prev => ({ ...prev, images: [...prev.images, newImage] }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAiTidy = async () => {
    if (!editedNote.content) return;
    setIsAiLoading(true);
    try {
      const result = await tidyUpNote(editedNote.content);
      setEditedNote(prev => ({
        ...prev,
        title: result.title || prev.title,
        content: result.content || prev.content,
        category: result.category || prev.category,
        tags: [...new Set([...prev.tags, ...result.tags])]
      }));
    } catch (e) {
      console.error(e);
      alert("AI Tidy failed. Ensure you have set your API Key in Netlify environment variables.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const toggleRecording = async () => {
    if (isRecording) {
      if (mediaRecorderRef.current) {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      setRecordingTime(0);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        const chunks: Blob[] = [];

        mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
        mediaRecorder.onstop = () => {
          const blob = new Blob(chunks, { type: 'audio/ogg; codecs=opus' });
          const blobUrl = URL.createObjectURL(blob);
          const newVoice: VoiceMemo = {
            id: Date.now().toString(),
            blobUrl,
            duration: recordingTime
          };
          setEditedNote(prev => ({ ...prev, voiceMemos: [...prev.voiceMemos, newVoice] }));
          stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorder.start();
        setIsRecording(true);
        timerIntervalRef.current = setInterval(() => {
          setRecordingTime(prev => prev + 1);
        }, 1000);
      } catch (err) {
        console.error(err);
        alert("Microphone permission denied or not available.");
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const activeColor = NOTE_COLORS.find(c => c.name === editedNote.color) || NOTE_COLORS[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#eef2f6]/80 dark:bg-[#1f2125]/90 backdrop-blur-md sm:p-4 animate-in fade-in duration-300">
      
      {/* 3D Card Container */}
      <div className={`w-full h-full sm:h-[85vh] sm:max-w-4xl sm:rounded-[2.5rem] shadow-2xl flex flex-col transition-colors duration-500 ${activeColor.bg} border-t border-l border-white/60 dark:border-white/5 relative overflow-hidden`}>
        
        {/* Glossy Overlay */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/20 dark:bg-white/5 blur-3xl rounded-full -mr-20 -mt-20 pointer-events-none"></div>

        {/* Header */}
        <div className="flex items-center justify-between p-6 shrink-0 relative z-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={onClose}
              className="w-12 h-12 flex items-center justify-center rounded-xl bg-white/50 dark:bg-black/20 shadow-neu-flat dark:shadow-neu-dark-flat text-gray-600 dark:text-gray-300 hover:text-indigo-500 transition-all active:shadow-neu-pressed dark:active:shadow-neu-dark-pressed"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
            </button>
            <h2 className={`text-xl font-black tracking-tight ${isTrashed ? 'text-red-600' : 'text-gray-800 dark:text-gray-100'}`}>
              {isTrashed ? 'Trashed Note' : 'Workspace'}
            </h2>
          </div>
          
          <div className="flex items-center gap-4">
            {!isTrashed && (
              <button 
                onClick={() => onSave(editedNote)}
                className="px-8 py-3 bg-indigo-500 text-white rounded-xl font-bold shadow-[6px_6px_12px_rgba(99,102,241,0.4),-6px_-6px_12px_rgba(255,255,255,0.5)] hover:transform hover:-translate-y-0.5 active:shadow-[inset_4px_4px_8px_rgba(0,0,0,0.2)] transition-all"
              >
                Save Changes
              </button>
            )}
            
            {isTrashed && onRestore && (
               <button 
                  onClick={() => onRestore(editedNote.id)}
                  className="px-8 py-3 bg-green-500 text-white rounded-xl font-bold shadow-lg active:scale-95 transition-all"
                >
                  Restore
               </button>
            )}
          </div>
        </div>

        {/* Content Area - Scrollable */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-8 relative z-10 custom-scrollbar">
          
          {/* Title Input - "Pressed" look */}
          <div className="relative group">
            <input 
              type="text"
              placeholder="Give your idea a title..."
              value={editedNote.title}
              readOnly={isTrashed}
              onChange={(e) => setEditedNote(prev => ({ ...prev, title: e.target.value }))}
              className={`w-full bg-[#eef2f6] dark:bg-[#1a1d21] rounded-2xl p-6 text-2xl sm:text-3xl font-black 
              placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none 
              shadow-neu-pressed dark:shadow-neu-dark-pressed border-b border-transparent focus:border-indigo-500/30 transition-all
              ${isTrashed ? 'text-gray-500 cursor-not-allowed' : 'text-gray-800 dark:text-gray-100'}`}
            />
          </div>

          {/* Metadata Controls */}
          {!isTrashed && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-2">
              <div className="flex items-center gap-3 overflow-x-auto pb-2 sm:pb-0 scrollbar-hide">
                
                {/* Category Dropdown - Neumorphic */}
                <div className="relative">
                    <select 
                    value={editedNote.category}
                    onChange={(e) => setEditedNote(prev => ({ ...prev, category: e.target.value as NoteCategory }))}
                    className="appearance-none pl-4 pr-10 py-3 bg-[#eef2f6] dark:bg-[#1f2125] rounded-xl text-sm font-bold shadow-neu-flat dark:shadow-neu-dark-flat text-gray-700 dark:text-gray-200 focus:outline-none cursor-pointer hover:shadow-neu-pressed dark:hover:shadow-neu-dark-pressed transition-all"
                    >
                    {Object.values(NoteCategory).filter(c => c !== NoteCategory.TRASH).map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                    ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                    </div>
                </div>

                {/* Color Picker */}
                <div className="flex items-center gap-2 px-4 py-2 bg-[#eef2f6] dark:bg-[#1f2125] rounded-xl shadow-neu-pressed dark:shadow-neu-dark-pressed">
                  <div className="flex gap-2">
                    {NOTE_COLORS.map(c => (
                      <button 
                        key={c.name}
                        onClick={() => setEditedNote(prev => ({ ...prev, color: c.name }))}
                        className={`w-6 h-6 rounded-full transition-transform duration-300 ${c.bg} shadow-sm ${editedNote.color === c.name ? 'scale-125 ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-gray-900' : 'hover:scale-110'}`}
                      />
                    ))}
                  </div>
                </div>

                <button 
                  onClick={() => setEditedNote(prev => ({ ...prev, isPinned: !prev.isPinned }))}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${editedNote.isPinned ? 'bg-yellow-400 text-white shadow-[inset_3px_3px_6px_rgba(0,0,0,0.2)]' : 'bg-[#eef2f6] dark:bg-[#1f2125] shadow-neu-flat dark:shadow-neu-dark-flat text-gray-400'}`}
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M16 9V4l1 0V2H7v2h1v5L6 11v2h5v7l1 1 1-1v-7h5v-2L16 9z" /></svg>
                </button>
              </div>
            </div>
          )}

          {/* Text Area - Pressed Look */}
          <div className="relative">
            <textarea 
                placeholder="Start typing your thoughts here..."
                value={editedNote.content}
                readOnly={isTrashed}
                onChange={(e) => setEditedNote(prev => ({ ...prev, content: e.target.value }))}
                className={`w-full bg-[#eef2f6] dark:bg-[#1a1d21] rounded-2xl p-6 min-h-[300px] 
                text-lg font-medium leading-relaxed resize-none focus:outline-none
                shadow-neu-pressed dark:shadow-neu-dark-pressed
                placeholder-gray-400 dark:placeholder-gray-600
                ${isTrashed ? 'text-gray-500 cursor-not-allowed' : 'text-gray-700 dark:text-gray-200'}`}
            />
          </div>

          {/* Attachments Section */}
          {(editedNote.images.length > 0 || editedNote.voiceMemos.length > 0 || editedNote.drawing) && (
            <div className="space-y-6 pt-6">
              <h4 className="text-sm font-black text-gray-400 uppercase tracking-widest pl-2">Attachments</h4>
              
              {editedNote.images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                  {editedNote.images.map(img => (
                    <div key={img.id} className="relative aspect-video rounded-2xl overflow-hidden group shadow-neu-flat dark:shadow-neu-dark-flat border-4 border-[#eef2f6] dark:border-[#1f2125]">
                      <img src={img.url} className="w-full h-full object-cover transform transition-transform group-hover:scale-110" />
                      {!isTrashed && (
                        <button 
                          onClick={() => setEditedNote(prev => ({ ...prev, images: prev.images.filter(i => i.id !== img.id) }))}
                          className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {editedNote.voiceMemos.length > 0 && (
                <div className="space-y-3">
                  {editedNote.voiceMemos.map(memo => (
                    <div key={memo.id} className="flex items-center gap-4 p-4 bg-[#eef2f6] dark:bg-[#1f2125] rounded-2xl shadow-neu-flat dark:shadow-neu-dark-flat">
                      <div className="w-12 h-12 rounded-full bg-indigo-500 text-white flex items-center justify-center shadow-[inset_2px_2px_5px_rgba(0,0,0,0.2)]">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                           <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                        </svg>
                      </div>
                      <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden shadow-inner">
                         <div className="h-full bg-indigo-500 w-1/3 rounded-full"></div>
                      </div>
                      <audio controls src={memo.blobUrl} className="hidden" />
                      <span className="text-xs font-bold text-gray-500 dark:text-gray-400 font-mono bg-gray-200 dark:bg-black/20 px-2 py-1 rounded shadow-neu-pressed dark:shadow-neu-dark-pressed">{formatTime(memo.duration)}</span>
                      {!isTrashed && (
                        <button 
                          onClick={() => setEditedNote(prev => ({ ...prev, voiceMemos: prev.voiceMemos.filter(v => v.id !== memo.id) }))}
                          className="p-2 text-red-400 hover:text-red-600 transition-colors"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {editedNote.drawing && (
                <div className="relative group max-w-md mx-auto rounded-3xl overflow-hidden border-8 border-[#eef2f6] dark:border-[#1f2125] shadow-neu-flat dark:shadow-neu-dark-flat">
                  <img src={editedNote.drawing} className="w-full bg-white" />
                  {!isTrashed && (
                    <button 
                      onClick={() => setEditedNote(prev => ({ ...prev, drawing: undefined }))}
                      className="absolute top-4 right-4 p-2 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-lg hover:scale-110"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {showDrawing && !isTrashed && (
            <div className="pt-8 pb-4">
              <div className="bg-[#eef2f6] dark:bg-[#1a1d21] p-4 rounded-3xl shadow-neu-pressed dark:shadow-neu-dark-pressed">
                  <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-4 uppercase tracking-widest flex justify-between items-center px-2">
                    <span>Creative Canvas</span>
                    <button onClick={() => setShowDrawing(false)} className="text-red-500 font-bold hover:underline">Close Canvas</button>
                  </h4>
                  <DrawingCanvas onSave={(data) => { setEditedNote(prev => ({ ...prev, drawing: data })); setShowDrawing(false); }} initialData={editedNote.drawing} />
              </div>
            </div>
          )}

          {/* Reminder Section */}
          {showDatePicker && !isTrashed && (
            <div className="pt-8 pb-4">
              <div className="bg-[#eef2f6] dark:bg-[#1a1d21] p-6 rounded-3xl shadow-neu-pressed dark:shadow-neu-dark-pressed animate-in fade-in slide-in-from-bottom-4 duration-300">
                  <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-4 uppercase tracking-widest flex justify-between items-center">
                    <span className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      Set Reminder
                    </span>
                    <button onClick={() => setShowDatePicker(false)} className="text-indigo-500 font-bold hover:underline">Done</button>
                  </h4>
                  
                  <div className="flex flex-col sm:flex-row gap-4 items-center">
                    <div className="relative w-full">
                      <input 
                        type="datetime-local"
                        value={editedNote.reminder ? new Date(editedNote.reminder).toISOString().slice(0, 16) : ''}
                        onChange={(e) => {
                          const date = new Date(e.target.value);
                          if (!isNaN(date.getTime())) {
                             setEditedNote(prev => ({ ...prev, reminder: date.getTime() }));
                          }
                        }}
                        className="w-full bg-[#eef2f6] dark:bg-[#1f2125] p-4 rounded-xl shadow-neu-flat dark:shadow-neu-dark-flat outline-none text-gray-700 dark:text-gray-200 font-bold focus:shadow-neu-pressed dark:focus:shadow-neu-dark-pressed transition-all"
                      />
                    </div>
                    
                    {editedNote.reminder && (
                       <button 
                         onClick={() => setEditedNote(prev => ({ ...prev, reminder: undefined }))}
                         className="px-4 py-3 bg-red-50 text-red-500 rounded-xl shadow-neu-flat hover:shadow-neu-pressed font-bold whitespace-nowrap dark:bg-red-900/20 dark:shadow-none dark:border dark:border-red-500/30"
                       >
                         Clear
                       </button>
                    )}
                  </div>
                  {editedNote.reminder && (
                    <p className="mt-4 text-xs font-bold text-indigo-500 text-center sm:text-left">
                      Reminder set for: {new Date(editedNote.reminder).toLocaleString()}
                    </p>
                  )}
              </div>
            </div>
          )}
        </div>

        {/* 3D Floating Toolbar */}
        <div className={`p-6 z-20 shrink-0 ${isTrashed ? 'bg-red-50/50' : ''}`}>
          <div className="flex items-center justify-center sm:justify-start gap-4 sm:gap-6 bg-[#eef2f6] dark:bg-[#1f2125] p-3 rounded-3xl shadow-neu-flat dark:shadow-neu-dark-flat max-w-fit mx-auto sm:mx-0">
            {!isTrashed ? (
              <>
                <input 
                  type="file" 
                  accept="image/*" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  className="hidden" 
                />

                <button 
                  onClick={handleAiTidy}
                  disabled={isAiLoading || !editedNote.content}
                  className={`w-12 h-12 flex items-center justify-center rounded-2xl transition-all shadow-neu-flat dark:shadow-neu-dark-flat hover:shadow-neu-pressed dark:hover:shadow-neu-dark-pressed active:scale-95 ${isAiLoading ? 'animate-spin text-indigo-500' : 'text-purple-500 hover:text-purple-600'}`}
                  title="AI Tidy Up"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                </button>
                
                <div className="w-px h-8 bg-gray-300 dark:bg-gray-700 mx-2"></div>
                
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-12 h-12 flex items-center justify-center rounded-2xl text-gray-500 dark:text-gray-400 hover:text-indigo-500 transition-all shadow-neu-flat dark:shadow-neu-dark-flat hover:shadow-neu-pressed dark:hover:shadow-neu-dark-pressed active:scale-95"
                  title="Add Image"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </button>
                
                <button 
                  onClick={toggleRecording}
                  className={`w-12 h-12 flex items-center justify-center rounded-2xl transition-all shadow-neu-flat dark:shadow-neu-dark-flat hover:shadow-neu-pressed dark:hover:shadow-neu-dark-pressed active:scale-95 ${isRecording ? 'text-red-500 animate-pulse bg-red-50 dark:bg-red-900/20' : 'text-gray-500 dark:text-gray-400 hover:text-indigo-500'}`}
                  title="Record Voice"
                >
                   {isRecording ? (
                     <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24"><path d="M6 6h12v12H6z" /></svg>
                   ) : (
                     <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                       <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                     </svg>
                   )}
                </button>
                
                <button 
                  onClick={() => setShowDrawing(!showDrawing)}
                  className={`w-12 h-12 flex items-center justify-center rounded-2xl transition-all shadow-neu-flat dark:shadow-neu-dark-flat hover:shadow-neu-pressed dark:hover:shadow-neu-dark-pressed active:scale-95 ${showDrawing ? 'text-indigo-500 shadow-neu-pressed' : 'text-gray-500 dark:text-gray-400 hover:text-indigo-500'}`}
                  title="Draw"
                >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                       <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                    </svg>
                </button>
                
                <button 
                  className={`w-12 h-12 flex items-center justify-center rounded-2xl transition-all shadow-neu-flat dark:shadow-neu-dark-flat hover:shadow-neu-pressed dark:hover:shadow-neu-dark-pressed active:scale-95 ${showDatePicker ? 'text-indigo-500 shadow-neu-pressed' : 'text-gray-500 dark:text-gray-400 hover:text-indigo-500'}`}
                  onClick={() => setShowDatePicker(!showDatePicker)}
                  title="Set Reminder"
                >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </button>
                
                <div className="w-px h-8 bg-gray-300 dark:bg-gray-700 mx-2"></div>
                
                <button 
                  onClick={() => onDelete(editedNote.id)}
                  className="w-12 h-12 flex items-center justify-center rounded-2xl text-red-400 hover:text-red-600 transition-all shadow-neu-flat dark:shadow-neu-dark-flat hover:shadow-neu-pressed dark:hover:shadow-neu-dark-pressed active:scale-95"
                  title="Delete Note"
                >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                </button>
              </>
            ) : (
              <div className="flex gap-4 w-full">
                 <button 
                   onClick={() => onDelete(editedNote.id)}
                   className="px-6 py-3 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-bold rounded-xl hover:bg-red-200 transition-all shadow-neu-flat dark:shadow-neu-dark-flat"
                 >
                   Delete Permanently
                 </button>
                 <button 
                    onClick={() => onRestore && onRestore(editedNote.id)}
                    className="px-6 py-3 bg-indigo-500 text-white font-bold rounded-xl hover:bg-indigo-600 transition-all shadow-lg"
                 >
                    Restore
                 </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoteEditor;
