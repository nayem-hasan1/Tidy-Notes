
export enum NoteCategory {
  ALL = 'All',
  WORK = 'Work',
  SCHOOL = 'School',
  PERSONAL = 'Personal',
  IDEAS = 'Ideas',
  TODO = 'To-Do',
  TRASH = 'Trash'
}

export interface VoiceMemo {
  id: string;
  blobUrl: string;
  duration: number;
}

export interface ImageData {
  id: string;
  url: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  category: NoteCategory;
  tags: string[];
  color: string;
  updatedAt: number;
  isPinned: boolean;
  images: ImageData[];
  voiceMemos: VoiceMemo[];
  drawing?: string; // base64
  reminder?: number; // timestamp
  isTrashed?: boolean;
}

export type ViewMode = 'grid' | 'list' | 'compact';

export interface AppState {
  notes: Note[];
  viewMode: ViewMode;
  searchQuery: string;
  selectedCategory: NoteCategory;
}
