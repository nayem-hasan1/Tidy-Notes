
import React from 'react';

// Using gradients to create a 3D surface feel
export const NOTE_COLORS = [
  { 
    name: 'Default', 
    bg: 'bg-gradient-to-br from-[#ffffff] to-[#e6e9f0] dark:from-[#2c2f36] dark:to-[#22242a]', 
    border: 'border-white/50 dark:border-white/5', 
    text: 'text-gray-800 dark:text-gray-100' 
  },
  { 
    name: 'Soft Yellow', 
    bg: 'bg-gradient-to-br from-[#fffdf0] to-[#fef9c3] dark:from-[#423e2a] dark:to-[#363220]', 
    border: 'border-yellow-100/50 dark:border-yellow-900/10', 
    text: 'text-gray-900 dark:text-yellow-50' 
  },
  { 
    name: 'Rose', 
    bg: 'bg-gradient-to-br from-[#fff1f2] to-[#ffe4e6] dark:from-[#4c2b33] dark:to-[#3f2026]', 
    border: 'border-rose-100/50 dark:border-rose-900/10', 
    text: 'text-gray-900 dark:text-rose-50' 
  },
  { 
    name: 'Mint', 
    bg: 'bg-gradient-to-br from-[#f0fdf4] to-[#dcfce7] dark:from-[#1e3a29] dark:to-[#172e20]', 
    border: 'border-emerald-100/50 dark:border-emerald-900/10', 
    text: 'text-gray-900 dark:text-emerald-50' 
  },
  { 
    name: 'Sky', 
    bg: 'bg-gradient-to-br from-[#f0f9ff] to-[#e0f2fe] dark:from-[#1e3a52] dark:to-[#172c3e]', 
    border: 'border-sky-100/50 dark:border-sky-900/10', 
    text: 'text-gray-900 dark:text-sky-50' 
  },
  { 
    name: 'Lavender', 
    bg: 'bg-gradient-to-br from-[#faf5ff] to-[#f3e8ff] dark:from-[#3b2a4f] dark:to-[#2e203d]', 
    border: 'border-purple-100/50 dark:border-purple-900/10', 
    text: 'text-gray-900 dark:text-purple-50' 
  },
  { 
    name: 'Peach', 
    bg: 'bg-gradient-to-br from-[#fff7ed] to-[#ffedd5] dark:from-[#432c25] dark:to-[#36221c]', 
    border: 'border-orange-100/50 dark:border-orange-900/10', 
    text: 'text-gray-900 dark:text-orange-50' 
  },
];

export const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  All: (
    <svg className="w-5 h-5 drop-shadow-sm" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
  ),
  Work: (
    <svg className="w-5 h-5 drop-shadow-sm" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  ),
  School: (
    <svg className="w-5 h-5 drop-shadow-sm" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  ),
  Personal: (
    <svg className="w-5 h-5 drop-shadow-sm" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),
  Ideas: (
    <svg className="w-5 h-5 drop-shadow-sm" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
  ),
  'To-Do': (
    <svg className="w-5 h-5 drop-shadow-sm" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  Trash: (
    <svg className="w-5 h-5 drop-shadow-sm" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  ),
};
