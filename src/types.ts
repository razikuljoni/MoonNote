export type NoteColor = 
  | 'default' 
  | 'blue' 
  | 'yellow' 
  | 'dark' 
  | 'pink' 
  | 'teal' 
  | 'orange' 
  | 'purple'
  | 'green';

export type NoteType = 'general' | 'checklist' | 'task' | 'sketch' | 'audio';

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface AudioAttachment {
  duration: string;
  seconds: number;
  url?: string;
  recordedAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  date: string;
  updatedAt: number;
  folderId?: string;
  tag: string;
  color: NoteColor;
  isFavorite: boolean;
  isPinned: boolean;
  isLocked: boolean;
  pinCode?: string;
  noteType: NoteType;
  checklistItems: ChecklistItem[];
  images: string[];
  sketchData?: string;
  audio?: AudioAttachment;
  hashtags: string[];
  mentions: string[];
}

export interface Folder {
  id: string;
  name: string;
  icon: string;
  color: string;
  description?: string;
  createdAt: number;
}

export type ViewMode = 'grid' | 'list';
export type SortOption = 'date-desc' | 'date-asc' | 'title-asc' | 'title-desc';
export type DeviceFrame = 'mobile' | 'tablet' | 'full';
