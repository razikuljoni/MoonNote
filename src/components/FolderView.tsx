import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  FolderPlus, 
  Search, 
  ArrowLeft, 
  Plus, 
  Sparkles, 
  Trash2, 
  Edit3, 
  Folder as FolderIcon,
  Check,
  X
} from 'lucide-react';
import { Folder, Note, NoteColor, ViewMode } from '../types';
import { FolderCard } from './FolderCard';
import { NoteCard } from './NoteCard';

interface FolderViewProps {
  folders: Folder[];
  notes: Note[];
  selectedFolder: Folder | null;
  onSelectFolder: (folder: Folder | null) => void;
  onCreateFolder: (name: string, color: string, description: string) => void;
  onUpdateFolder: (id: string, name: string, color: string, description: string) => void;
  onDeleteFolder: (id: string) => void;
  onSelectNote: (note: Note) => void;
  onToggleFavorite: (noteId: string, e: React.MouseEvent) => void;
  onOptionsClick: (note: Note, e: React.MouseEvent) => void;
  onToggleChecklistItem: (noteId: string, itemId: string, e: React.MouseEvent) => void;
  onQuickDeleteNote: (noteId: string, e: React.MouseEvent) => void;
  onNewNoteInFolder: (folderId: string) => void;
  isDarkMode: boolean;
  viewMode: ViewMode;
}

const FOLDER_COLORS = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#6366F1'];

export function FolderView({
  folders,
  notes,
  selectedFolder,
  onSelectFolder,
  onCreateFolder,
  onUpdateFolder,
  onDeleteFolder,
  onSelectNote,
  onToggleFavorite,
  onOptionsClick,
  onToggleChecklistItem,
  onQuickDeleteNote,
  onNewNoteInFolder,
  isDarkMode,
  viewMode,
}: FolderViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [folderName, setFolderName] = useState('');
  const [folderDesc, setFolderDesc] = useState('');
  const [folderColor, setFolderColor] = useState(FOLDER_COLORS[0]);

  const openCreateModal = () => {
    setEditingFolderId(null);
    setFolderName('');
    setFolderDesc('');
    setFolderColor(FOLDER_COLORS[0]);
    setIsModalOpen(true);
  };

  const openEditModal = (folder: Folder, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingFolderId(folder.id);
    setFolderName(folder.name);
    setFolderDesc(folder.description || '');
    setFolderColor(folder.color || FOLDER_COLORS[0]);
    setIsModalOpen(true);
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderName.trim()) return;
    if (editingFolderId) {
      onUpdateFolder(editingFolderId, folderName, folderColor, folderDesc);
    } else {
      onCreateFolder(folderName, folderColor, folderDesc);
    }
    setIsModalOpen(false);
  };

  // If inside a folder
  if (selectedFolder) {
    const folderNotes = notes.filter((n) => n.folderId === selectedFolder.id);
    return (
      <div className="space-y-6 animate-fadeIn">
        {/* Top Header inside Folder */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => onSelectFolder(null)}
            className={`px-3.5 py-2 rounded-2xl flex items-center gap-2 text-xs font-bold transition border ${
              isDarkMode
                ? 'bg-slate-800/80 border-slate-700 text-slate-200 hover:bg-slate-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Folders</span>
          </button>

          <button
            onClick={() => onNewNoteInFolder(selectedFolder.id)}
            className="px-4 py-2 bg-[#4E33FF] hover:bg-[#4329e4] text-white rounded-2xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-500/25 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add to Folder</span>
          </button>
        </div>

        {/* Folder Banner Header */}
        <div
          className="rounded-2xl p-5 sm:p-6 text-white shadow-md relative overflow-hidden"
          style={{ backgroundColor: selectedFolder.color || '#4E33FF' }}
        >
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-widest font-bold bg-black/20 px-2.5 py-0.5 rounded-full">
                Active Folder
              </span>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight mt-2">
                {selectedFolder.name}
              </h2>
              <p className="text-xs sm:text-sm text-white/85 font-medium mt-0.5">
                {selectedFolder.description || 'Collection of organized notes'}
              </p>
            </div>
            <div className="text-right">
              <span className="text-2xl sm:text-3xl font-black">
                {folderNotes.length}
              </span>
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/80">
                {folderNotes.length === 1 ? 'Note' : 'Notes'}
              </p>
            </div>
          </div>
        </div>

        {/* Notes in folder */}
        {folderNotes.length === 0 ? (
          <div className={`p-10 rounded-3xl text-center border ${
            isDarkMode ? 'bg-slate-900/40 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'
          }`}>
            <FolderIcon className="w-10 h-10 mx-auto mb-3 opacity-40 text-[#4E33FF]" />
            <h3 className="font-bold text-base mb-1">No notes in this folder yet</h3>
            <p className="text-xs mb-4">Start taking notes in this category right now.</p>
            <button
              onClick={() => onNewNoteInFolder(selectedFolder.id)}
              className="px-4 py-2 bg-[#4E33FF] text-white rounded-xl text-xs font-bold shadow transition"
            >
              Create First Note
            </button>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 gap-4' : 'space-y-3'}>
            {folderNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onClick={() => onSelectNote(note)}
                onToggleFavorite={(e) => onToggleFavorite(note.id, e)}
                onOptionsClick={(e) => onOptionsClick(note, e)}
                onToggleChecklistItem={(itemId, e) => onToggleChecklistItem(note.id, itemId, e)}
                onDeleteQuick={(e) => onQuickDeleteNote(note.id, e)}
                isDarkMode={isDarkMode}
                viewMode={viewMode}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // All Folders Listing
  const filteredFolders = folders.filter((f) =>
    f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (f.description && f.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Folder Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className={`text-2xl font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            Folders
          </h2>
          <p className={`text-xs font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Organize and categorize your thoughts & projects
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-3.5 py-2 bg-[#4E33FF] hover:bg-[#4329e4] text-white rounded-2xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-500/20 transition"
        >
          <FolderPlus className="w-4 h-4" />
          <span>New Folder</span>
        </button>
      </div>

      {/* Search Folders */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search folders..."
          className={`w-full pl-11 pr-4 py-2.5 rounded-full text-xs sm:text-sm font-medium border transition focus:outline-none focus:ring-2 focus:ring-[#4E33FF]/30 focus:border-[#4E33FF] ${
            isDarkMode
              ? 'bg-slate-900/80 border-slate-800 text-white placeholder-slate-500'
              : 'bg-white border-slate-200/90 text-slate-900 placeholder-slate-400 shadow-xs'
          }`}
        />
      </div>

      {/* Folders Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {filteredFolders.map((folder) => {
          const count = notes.filter((n) => n.folderId === folder.id).length;
          return (
            <FolderCard
              key={folder.id}
              folder={folder}
              noteCount={count}
              onClick={() => onSelectFolder(folder)}
              onEdit={(e) => openEditModal(folder, e)}
              onDelete={(e) => {
                e.stopPropagation();
                if (confirm(`Delete folder "${folder.name}"? Notes inside will not be deleted.`)) {
                  onDeleteFolder(folder.id);
                }
              }}
              isDarkMode={isDarkMode}
            />
          );
        })}
      </div>

      {/* Create / Edit Folder Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsModalOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />
          <div className={`relative w-full max-w-sm rounded-3xl p-6 shadow-2xl z-10 ${
            isDarkMode ? 'bg-[#181B26] text-white border border-slate-800' : 'bg-white text-slate-900 border border-slate-100'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-black text-lg">
                {editingFolderId ? 'Edit Folder' : 'Create New Folder'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Folder Name</label>
                <input
                  type="text"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  placeholder="e.g. Daily memo ✍️"
                  autoFocus
                  required
                  className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-[#4E33FF] ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Description (Optional)</label>
                <input
                  type="text"
                  value={folderDesc}
                  onChange={(e) => setFolderDesc(e.target.value)}
                  placeholder="e.g. Notes & Journaling"
                  className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-[#4E33FF] ${
                    isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 block mb-2">Folder Color</label>
                <div className="flex items-center gap-2">
                  {FOLDER_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setFolderColor(c)}
                      style={{ backgroundColor: c }}
                      className={`w-8 h-8 rounded-full transition ${
                        folderColor === c ? 'scale-115 ring-2 ring-white ring-offset-2 ring-offset-slate-900' : 'opacity-80 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#4E33FF] text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20"
                >
                  {editingFolderId ? 'Save Changes' : 'Create Folder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
