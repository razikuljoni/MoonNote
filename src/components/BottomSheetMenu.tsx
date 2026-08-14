import { motion, AnimatePresence } from 'motion/react';
import { 
  Check, 
  Trash2, 
  Copy, 
  Share2, 
  Tag, 
  Lock, 
  Bell, 
  Info, 
  X,
  Sparkles,
  FolderOpen
} from 'lucide-react';
import { Note, NoteColor, Folder } from '../types';
import { COLOR_SCHEMES } from '../utils/themeColors';

interface BottomSheetMenuProps {
  isOpen: boolean;
  onClose: () => void;
  note: Note;
  folders: Folder[];
  onColorChange: (color: NoteColor) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onShare: () => void;
  onToggleLock: () => void;
  onFolderChange: (folderId?: string) => void;
  isDarkMode: boolean;
}

export function BottomSheetMenu({
  isOpen,
  onClose,
  note,
  folders,
  onColorChange,
  onDelete,
  onDuplicate,
  onShare,
  onToggleLock,
  onFolderChange,
  isDarkMode,
}: BottomSheetMenuProps) {
  if (!isOpen) return null;

  const colorsList: NoteColor[] = ['default', 'blue', 'yellow', 'pink', 'teal', 'orange', 'purple', 'dark', 'green'];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end justify-center pointer-events-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-xs"
        />

        {/* Sheet Content */}
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 26, stiffness: 300 }}
          className={`relative w-full max-w-lg rounded-t-3xl p-6 shadow-2xl z-10 ${
            isDarkMode ? 'bg-[#181B26] text-white border-t border-slate-800' : 'bg-white text-slate-900 border-t border-slate-100'
          }`}
        >
          {/* Handle bar */}
          <div className="w-12 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-5" />

          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-extrabold tracking-tight">Note Options</h3>
            <button
              onClick={onClose}
              className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Color Palette Section matching image 3/6 */}
          <div className="mb-6">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-3">
              Background Color
            </span>
            <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
              {colorsList.map((colorKey) => {
                const colorInfo = COLOR_SCHEMES[colorKey];
                const isSelected = note.color === colorKey;
                return (
                  <button
                    key={colorKey}
                    type="button"
                    onClick={() => onColorChange(colorKey)}
                    className="relative flex-shrink-0 w-9 h-9 rounded-full transition-transform hover:scale-110 flex items-center justify-center shadow-xs"
                    style={{ backgroundColor: colorInfo.dotColor }}
                    title={colorInfo.label}
                  >
                    {isSelected && (
                      <Check className={`w-4 h-4 ${colorKey === 'default' || colorKey === 'yellow' ? 'text-black' : 'text-white'} stroke-[3]`} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Folder Assignment */}
          <div className="mb-4">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Assigned Folder
            </span>
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => onFolderChange(undefined)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                  !note.folderId
                    ? 'bg-[#4E33FF] text-white border-[#4E33FF]'
                    : isDarkMode
                    ? 'bg-slate-800/80 border-slate-700 text-slate-300'
                    : 'bg-slate-100 border-slate-200 text-slate-700'
                }`}
              >
                No Folder
              </button>
              {folders.map((f) => (
                <button
                  key={f.id}
                  onClick={() => onFolderChange(f.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border whitespace-nowrap transition flex items-center gap-1.5 ${
                    note.folderId === f.id
                      ? 'bg-[#4E33FF] text-white border-[#4E33FF]'
                      : isDarkMode
                      ? 'bg-slate-800/80 border-slate-700 text-slate-300'
                      : 'bg-slate-100 border-slate-200 text-slate-700'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: f.color }} />
                  {f.name}
                </button>
              ))}
            </div>
          </div>

          {/* Action List */}
          <div className="space-y-1 divide-y divide-slate-100 dark:divide-slate-800/60 pt-1">
            <button
              onClick={() => {
                onDuplicate();
                onClose();
              }}
              className="w-full py-3 flex items-center gap-3.5 text-sm font-semibold hover:opacity-80 transition text-left"
            >
              <Copy className="w-4 h-4 text-slate-400" />
              <span>Make a copy</span>
            </button>

            <button
              onClick={() => {
                onShare();
                onClose();
              }}
              className="w-full py-3 flex items-center gap-3.5 text-sm font-semibold hover:opacity-80 transition text-left"
            >
              <Share2 className="w-4 h-4 text-slate-400" />
              <span>Share note</span>
            </button>

            <button
              onClick={() => {
                onToggleLock();
                onClose();
              }}
              className="w-full py-3 flex items-center justify-between text-sm font-semibold hover:opacity-80 transition text-left"
            >
              <div className="flex items-center gap-3.5">
                <Lock className="w-4 h-4 text-slate-400" />
                <span>{note.isLocked ? 'Remove Password Lock' : 'Set Password Lock'}</span>
              </div>
              <span className="text-xs text-slate-400">
                {note.isLocked ? 'Protected' : 'Not set'}
              </span>
            </button>

            <button
              onClick={() => {
                onDelete();
                onClose();
              }}
              className="w-full py-3 flex items-center gap-3.5 text-sm font-bold text-red-500 hover:text-red-600 transition text-left"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete note</span>
            </button>
          </div>

          {/* Footer Metadata */}
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-400">
            {note.date} • {note.content.length} characters • {note.noteType.toUpperCase()}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
