import { motion } from 'motion/react';
import { 
  FileText, 
  FolderClosed, 
  Mic, 
  Camera, 
  PenTool, 
  Plus 
} from 'lucide-react';

export type MainTab = 'notes' | 'folders';

interface BottomNavProps {
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
  onNewNote: () => void;
  onNewVoiceNote: () => void;
  onNewImageNote: () => void;
  onNewSketchNote: () => void;
  isDarkMode: boolean;
}

export function BottomNav({
  activeTab,
  onSelectTab,
  onNewNote,
  onNewVoiceNote,
  onNewImageNote,
  onNewSketchNote,
  isDarkMode,
}: BottomNavProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 pointer-events-none pb-4 px-4">
      <div className="max-w-md mx-auto relative flex items-center justify-between pointer-events-auto">
        {/* Floating Capsule Bar with Clean Minimalist Blur */}
        <div className={`w-full py-2 px-4 rounded-full border shadow-xl backdrop-blur-xl flex items-center justify-between ${
          isDarkMode
            ? 'bg-[#181B26]/95 border-slate-800 text-slate-400'
            : 'bg-white/95 border-slate-200/90 text-slate-500 shadow-slate-200/60'
        }`}>
          {/* Notes Tab */}
          <button
            type="button"
            onClick={() => onSelectTab('notes')}
            className={`p-2 rounded-full flex flex-col items-center gap-0.5 transition ${
              activeTab === 'notes'
                ? 'text-[#4E33FF] font-bold'
                : 'hover:text-slate-900 dark:hover:text-white'
            }`}
            title="All Notes"
          >
            <FileText className="w-4 h-4" />
            <span className="text-[9px] font-bold uppercase tracking-wider">Notes</span>
          </button>

          {/* Folders Tab */}
          <button
            type="button"
            onClick={() => onSelectTab('folders')}
            className={`p-2 rounded-full flex flex-col items-center gap-0.5 transition ${
              activeTab === 'folders'
                ? 'text-[#4E33FF] font-bold'
                : 'hover:text-slate-900 dark:hover:text-white'
            }`}
            title="Folders"
          >
            <FolderClosed className="w-4 h-4" />
            <span className="text-[9px] font-bold uppercase tracking-wider">Folders</span>
          </button>

          {/* Spacer for FAB */}
          <div className="w-12" />

          {/* Voice Memo Quick Trigger */}
          <button
            type="button"
            onClick={onNewVoiceNote}
            className="p-2 rounded-full flex flex-col items-center gap-0.5 hover:text-slate-900 dark:hover:text-white transition"
            title="Record Voice Note"
          >
            <Mic className="w-4 h-4" />
            <span className="text-[9px] font-bold uppercase tracking-wider">Voice</span>
          </button>

          {/* Sketch Quick Trigger */}
          <button
            type="button"
            onClick={onNewSketchNote}
            className="p-2 rounded-full flex flex-col items-center gap-0.5 hover:text-slate-900 dark:hover:text-white transition"
            title="Draw Sketch Note"
          >
            <PenTool className="w-4 h-4" />
            <span className="text-[9px] font-bold uppercase tracking-wider">Sketch</span>
          </button>
        </div>

        {/* Center Prominent Minimalist FAB */}
        <div className="absolute left-1/2 -top-5 -translate-x-1/2">
          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={onNewNote}
            className="w-13 h-13 rounded-full bg-[#4E33FF] hover:bg-[#4329e4] text-white flex items-center justify-center shadow-lg shadow-[#4E33FF]/35 ring-4 ring-white dark:ring-[#111319] transition"
            title="Create New Note"
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
