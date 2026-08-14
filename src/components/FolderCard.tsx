import React from 'react';
import { motion } from 'motion/react';
import { Folder, MoreVertical, Edit2, Trash2, ChevronRight, Sparkles } from 'lucide-react';
import { Folder as FolderType } from '../types';

export interface FolderCardProps {
  key?: React.Key;
  folder: FolderType;
  noteCount: number;
  onClick: () => void;
  onEdit: (e: React.MouseEvent) => void;
  onDelete: (e: React.MouseEvent) => void;
  isDarkMode: boolean;
  isSelected?: boolean;
}

export function FolderCard({
  folder,
  noteCount,
  onClick,
  onEdit,
  onDelete,
  isDarkMode,
  isSelected,
}: FolderCardProps) {
  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`relative group cursor-pointer transition-all duration-200 ${
        isSelected ? 'ring-2 ring-[#4E33FF]' : ''
      }`}
    >
      {/* Sleek Minimalist Folder Design */}
      <div className="relative rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition border border-black/5 dark:border-white/5">
        {/* Top Folder Tab */}
        <div
          className="h-9 px-4 pt-1.5 flex items-center justify-between text-white font-bold text-xs"
          style={{ backgroundColor: folder.color || '#4E33FF', filter: 'brightness(0.92)' }}
        >
          <div className="w-14 h-3 bg-white/30 rounded-t-md -mb-3 backdrop-blur-xs" />
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
            <button
              onClick={onEdit}
              className="p-1 hover:bg-black/20 rounded-md transition"
              title="Edit folder"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onDelete}
              className="p-1 hover:bg-red-600/60 rounded-md transition"
              title="Delete folder"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Paper insert peeking out from folder */}
        <div className="mx-3 -mt-2 h-2.5 bg-white/90 dark:bg-slate-200 rounded-t-md shadow-xs" />

        {/* Main Folder Body */}
        <div
          className="p-4 sm:p-5 text-white"
          style={{ backgroundColor: folder.color || '#4E33FF' }}
        >
          <div className="flex items-start justify-between">
            <div>
              <h4 className="text-base sm:text-lg font-bold tracking-tight">
                {folder.name}
              </h4>
              <p className="text-xs text-white/80 font-medium mt-0.5 line-clamp-1">
                {folder.description || 'Collection'}
              </p>
            </div>
            <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-xs group-hover:bg-white group-hover:text-slate-900 transition">
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="mt-5 pt-2.5 border-t border-white/20 flex items-center justify-between text-[11px] font-bold text-white/90">
            <span>{noteCount} {noteCount === 1 ? 'note' : 'notes'}</span>
            <span className="text-[9px] bg-black/20 px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold">
              Open
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
