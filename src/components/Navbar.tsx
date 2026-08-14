import React from 'react';
import { 
  Search, 
  Sun, 
  Moon, 
  LayoutGrid, 
  List, 
  SlidersHorizontal, 
  Mic, 
  Smartphone, 
  Monitor, 
  Sparkles,
  FolderOpen,
  Cloud,
  Radio
} from 'lucide-react';
import { ViewMode, SortOption, DeviceFrame } from '../types';
import { User } from '../lib/firebase';

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  viewMode: ViewMode;
  onToggleViewMode: () => void;
  sortOption: SortOption;
  onSortChange: (sort: SortOption) => void;
  activeTag: string;
  onSelectTag: (tag: string) => void;
  tags: string[];
  deviceFrame: DeviceFrame;
  onToggleDeviceFrame: (frame: DeviceFrame) => void;
  totalNotesCount: number;
  currentUser?: User | null;
  onOpenAuthModal?: () => void;
  onOpenAIChatModal?: () => void;
  onOpenLiveVoiceModal?: () => void;
  isSyncing?: boolean;
}

export function Navbar({
  searchQuery,
  onSearchChange,
  isDarkMode,
  onToggleDarkMode,
  viewMode,
  onToggleViewMode,
  sortOption,
  onSortChange,
  activeTag,
  onSelectTag,
  tags,
  deviceFrame,
  onToggleDeviceFrame,
  totalNotesCount,
  currentUser,
  onOpenAuthModal,
  onOpenAIChatModal,
  onOpenLiveVoiceModal,
  isSyncing,
}: NavbarProps) {
  return (
    <header className="space-y-3 pt-1 pb-1">
      {/* Top Identity & Controls Bar */}
      <div className="flex items-center justify-between gap-2 sm:gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          {/* Moonnote Branding & Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#4E33FF] text-white flex items-center justify-center font-black shadow-md shadow-[#4E33FF]/20">
              <span className="text-lg">🌙</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className={`text-xl sm:text-2xl font-extrabold tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  Moonnote
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-[#4E33FF]/10 text-[#4E33FF] dark:text-[#8b79ff] text-[10px] font-bold uppercase tracking-wider">
                  AI
                </span>
              </div>
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <span>{totalNotesCount} {totalNotesCount === 1 ? 'note' : 'notes'}</span>
                {currentUser && (
                  <span className="text-emerald-500 font-bold flex items-center gap-0.5">
                    • <Cloud className="w-2.5 h-2.5" /> Synced
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Global Controls: AI Copilot, Live Voice, Frame, Theme Toggle, Avatar */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Gemini AI Copilot Button */}
          {onOpenAIChatModal && (
            <button
              onClick={onOpenAIChatModal}
              className="px-3 py-1.5 rounded-full bg-linear-to-r from-[#4E33FF] to-indigo-600 hover:from-[#4329e4] hover:to-indigo-700 text-white text-xs font-bold shadow-md shadow-[#4E33FF]/20 flex items-center gap-1.5 transition"
              title="Open Gemini AI Chat Copilot"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">AI Copilot</span>
            </button>
          )}

          {/* Gemini Live Voice Mode Button */}
          {onOpenLiveVoiceModal && (
            <button
              onClick={onOpenLiveVoiceModal}
              className={`p-1.5 sm:px-2.5 sm:py-1.5 rounded-full border text-xs font-bold flex items-center gap-1 transition ${
                isDarkMode
                  ? 'bg-slate-900 border-slate-800 text-pink-400 hover:bg-slate-800'
                  : 'bg-white border-slate-200 text-pink-600 hover:bg-pink-50 shadow-xs'
              }`}
              title="Gemini Live Voice Conversations (Live API)"
            >
              <Radio className="w-3.5 h-3.5 animate-pulse text-pink-500" />
              <span className="hidden md:inline">Voice Live</span>
            </button>
          )}

          {/* Device Frame Mode Toggle */}
          <div className={`flex items-center p-0.5 rounded-full border ${
            isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200/80 shadow-xs'
          }`}>
            <button
              onClick={() => onToggleDeviceFrame('mobile')}
              className={`p-1.5 rounded-full transition ${
                deviceFrame === 'mobile'
                  ? 'bg-[#4E33FF] text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
              title="Mobile Device Frame"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onToggleDeviceFrame('full')}
              className={`p-1.5 rounded-full transition ${
                deviceFrame === 'full'
                  ? 'bg-[#4E33FF] text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
              title="Full Web Width"
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Dark / Light Mode Switcher */}
          <button
            onClick={onToggleDarkMode}
            className={`p-2 rounded-full border transition ${
              isDarkMode
                ? 'bg-slate-900 border-slate-800 text-amber-400 hover:bg-slate-800'
                : 'bg-white border-slate-200/80 text-slate-700 hover:bg-slate-50 shadow-xs'
            }`}
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Firebase Auth & Account Button */}
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="relative cursor-pointer focus:outline-none"
            title={currentUser ? `Signed in as ${currentUser.displayName || currentUser.email}` : 'Sign in with Google to sync notes to Firestore Cloud'}
          >
            <img
              src={currentUser?.photoURL || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"}
              alt={currentUser?.displayName || "User"}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-[#4E33FF]/30 shadow-xs"
            />
            <span className={`w-2.5 h-2.5 rounded-full absolute -bottom-0.5 -right-0.5 ring-2 ring-white dark:ring-slate-900 ${
              currentUser ? 'bg-emerald-500' : 'bg-slate-400'
            }`} />
          </button>
        </div>
      </div>

      {/* Prominent Minimalist Rounded Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search your notes, tasks, #tags..."
          className={`w-full pl-11 pr-24 py-3 rounded-full text-xs sm:text-sm font-medium border transition focus:outline-none focus:ring-2 focus:ring-[#4E33FF]/30 focus:border-[#4E33FF] ${
            isDarkMode
              ? 'bg-slate-900/80 border-slate-800 text-white placeholder-slate-500'
              : 'bg-white border-slate-200/90 text-slate-900 placeholder-slate-400 shadow-xs'
          }`}
        />

        {/* Right Search Bar Controls */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <button
            onClick={onToggleViewMode}
            className={`p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition`}
            title={viewMode === 'grid' ? 'Switch to List View' : 'Switch to Grid View'}
          >
            {viewMode === 'grid' ? <List className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
          </button>
          <div className="w-px h-3.5 bg-slate-200 dark:bg-slate-800" />
          <div className="p-1.5 text-slate-400" title="Voice Search Ready">
            <Mic className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Sort & Filter Controls Row */}
      <div className="flex items-center justify-between text-xs pt-0.5">
        <span className="font-bold text-slate-400 uppercase tracking-widest text-[10px]">
          Categories
        </span>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Sort:</span>
          <select
            value={sortOption}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className={`text-[11px] font-semibold rounded-lg px-2 py-1 border focus:outline-none cursor-pointer ${
              isDarkMode
                ? 'bg-slate-900 border-slate-800 text-slate-200'
                : 'bg-white border-slate-200/80 text-slate-700 shadow-xs'
            }`}
          >
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="title-asc">Title A-Z</option>
            <option value="title-desc">Title Z-A</option>
          </select>
        </div>
      </div>

      {/* Horizontal Scrollable Clean Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {tags.map((tag) => {
          const isSelected = activeTag === tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => onSelectTag(tag)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-[#4E33FF] text-white shadow-sm shadow-[#4E33FF]/30'
                  : isDarkMode
                  ? 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-800'
                  : 'bg-white hover:bg-slate-50 text-slate-600 border border-slate-200/70 shadow-xs'
              }`}
            >
              {tag}
            </button>
          );
        })}
      </div>
    </header>
  );
}
