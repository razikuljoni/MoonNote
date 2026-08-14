import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Share2, Copy, Check, X, FileText, Smartphone, Download, ExternalLink } from 'lucide-react';
import { Note } from '../types';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  note: Note;
  isDarkMode: boolean;
}

export function ShareModal({ isOpen, onClose, note, isDarkMode }: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyText = () => {
    let text = `${note.title}\n${note.date}\n\n${note.content}\n`;
    if (note.checklistItems && note.checklistItems.length > 0) {
      text += '\nChecklist:\n' + note.checklistItems.map(c => `[${c.completed ? 'x' : ' '}] ${c.text}`).join('\n');
    }
    if (note.hashtags && note.hashtags.length > 0) {
      text += '\n\nTags: ' + note.hashtags.join(' ');
    }
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-xs"
        />

        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className={`relative w-full max-w-sm rounded-3xl p-6 shadow-2xl z-10 ${
            isDarkMode ? 'bg-[#181B26] text-white border border-slate-800' : 'bg-white text-slate-900 border border-slate-100'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-2xl bg-[#4E33FF]/15 flex items-center justify-center text-[#4E33FF]">
              <Share2 className="w-5 h-5" />
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <h3 className="text-lg font-black tracking-tight mb-1">Share Note</h3>
          <p className="text-xs text-slate-400 mb-5">
            Share "{note.title || 'Untitled Note'}" with friends or other apps.
          </p>

          {/* Quick Preview Box */}
          <div className={`p-3.5 rounded-2xl border mb-5 text-xs ${
            isDarkMode ? 'bg-slate-900/60 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
          }`}>
            <p className="font-bold text-sm mb-1">{note.title}</p>
            <p className="line-clamp-2 text-slate-400">{note.content || 'No text content'}</p>
          </div>

          <div className="space-y-2">
            <button
              onClick={handleCopyText}
              className="w-full py-3 px-4 rounded-xl bg-[#4E33FF] hover:bg-[#4329e4] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 transition"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied to Clipboard!' : 'Copy Note Text'}
            </button>

            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: note.title,
                    text: `${note.title}\n\n${note.content}`,
                  }).catch(() => {});
                } else {
                  handleCopyText();
                }
              }}
              className={`w-full py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition ${
                isDarkMode ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              Native Device Share
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
