import React, { useState, useRef, useEffect } from 'react';
import { 
  ArrowLeft, 
  Check, 
  RotateCcw, 
  RotateCw, 
  Bookmark, 
  MoreVertical, 
  Plus, 
  X, 
  CheckCircle2, 
  Circle, 
  Trash2, 
  Bold, 
  Italic, 
  Underline as UnderlineIcon, 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  List, 
  ListOrdered, 
  CheckSquare, 
  Quote, 
  Image as ImageIcon, 
  PenTool, 
  Mic, 
  Tag as TagIcon, 
  Palette, 
  Sparkles,
  Link2,
  AtSign,
  Hash,
  Lock,
  Calendar,
  MessageSquare
} from 'lucide-react';
import { Note, NoteColor, ChecklistItem, Folder, AudioAttachment } from '../types';
import { COLOR_SCHEMES } from '../utils/themeColors';
import { SketchCanvas } from './SketchCanvas';
import { AudioRecorder } from './AudioRecorder';
import { BottomSheetMenu } from './BottomSheetMenu';
import { AIToolsBar } from './AIToolsBar';
import { AIChatModal } from './AIChatModal';

interface NoteEditorProps {
  note: Note;
  folders: Folder[];
  onSave: (updatedNote: Note) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
  isDarkMode: boolean;
  onOpenLockModal: () => void;
  onOpenShareModal: () => void;
}

const PRESET_TAGS = ['Personal', 'Work', 'Family', 'Ideas', 'Design', 'Todo', 'Travel'];

const SAMPLE_MENTIONS = [
  { id: '1', name: 'Jordan Miller', role: 'UI/UX Lead', type: 'person' },
  { id: '2', name: 'Product Roadmap 2026', role: 'Doc file', type: 'file' },
  { id: '3', name: 'Alex Rivera', role: 'Frontend Engineer', type: 'person' },
  { id: '4', name: 'Design System Tokens.pdf', role: 'Asset', type: 'file' },
];

export function NoteEditor({
  note: initialNote,
  folders,
  onSave,
  onDelete,
  onBack,
  isDarkMode,
  onOpenLockModal,
  onOpenShareModal,
}: NoteEditorProps) {
  const [note, setNote] = useState<Note>(initialNote);
  const [showSketchPad, setShowSketchPad] = useState(false);
  const [showAudioRecorder, setShowAudioRecorder] = useState(false);
  const [showBottomSheet, setShowBottomSheet] = useState(false);
  const [showAIChatModal, setShowAIChatModal] = useState(false);
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right'>('left');
  const [newChecklistText, setNewChecklistText] = useState('');
  const [newTagInput, setNewTagInput] = useState('');
  const [showNewTagInput, setShowNewTagInput] = useState(false);
  
  // Mentions autocomplete popup
  const [showMentionsMenu, setShowMentionsMenu] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Auto-save on unmount or updates
  useEffect(() => {
    onSave(note);
  }, [note]);

  const colorScheme = COLOR_SCHEMES[note.color] || COLOR_SCHEMES.default;
  const isCustomColor = note.color !== 'default';

  const updateField = <K extends keyof Note>(field: K, value: Note[K]) => {
    setNote((prev) => ({
      ...prev,
      [field]: value,
      updatedAt: Date.now(),
    }));
  };

  // Checklist management
  const addChecklistItem = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newChecklistText.trim()) return;
    const newItem: ChecklistItem = {
      id: 'c_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      text: newChecklistText.trim(),
      completed: false,
    };
    updateField('checklistItems', [...note.checklistItems, newItem]);
    setNewChecklistText('');
  };

  const toggleChecklistItem = (id: string) => {
    const updated = note.checklistItems.map((item) =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    updateField('checklistItems', updated);
  };

  const removeChecklistItem = (id: string) => {
    updateField('checklistItems', note.checklistItems.filter((i) => i.id !== id));
  };

  // Image addition
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          updateField('images', [...note.images, reader.result]);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (index: number) => {
    const newImages = [...note.images];
    newImages.splice(index, 1);
    updateField('images', newImages);
  };

  // Text Formats & Blocks insertion
  const insertFormatting = (prefix: string, suffix: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const current = note.content;
    const selected = current.substring(start, end) || 'text';
    const updated = current.substring(0, start) + prefix + selected + suffix + current.substring(end);
    updateField('content', updated);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, end + prefix.length);
    }, 50);
  };

  // Mentions insert
  const insertMention = (name: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const current = note.content;
    const updated = current + (current.endsWith(' ') ? '' : ' ') + `@${name} `;
    updateField('content', updated);
    updateField('mentions', Array.from(new Set([...note.mentions, `@${name}`])));
    setShowMentionsMenu(false);
  };

  // Dynamic Word/Character count
  const characterCount = (note.title + note.content).length;
  const wordCount = (note.title + ' ' + note.content).trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className={`min-h-screen pb-32 flex flex-col ${
      isDarkMode ? 'bg-[#111319] text-white' : 'bg-[#F8FAFC] text-slate-900'
    }`}>
      {/* Top Sticky App Bar matching reference screenshots */}
      <div className={`sticky top-0 z-30 px-4 py-3 border-b flex items-center justify-between backdrop-blur-md ${
        isDarkMode ? 'bg-[#111319]/90 border-slate-800/80' : 'bg-white/90 border-slate-200/80'
      }`}>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className={`p-2 rounded-2xl transition border ${
              isDarkMode
                ? 'bg-slate-800/70 border-slate-700 text-slate-300 hover:bg-slate-700'
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
            }`}
            title="Back to notes"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div>
            <span className="text-[11px] font-bold text-slate-400 block tracking-wider uppercase">
              {note.folderId ? folders.find(f => f.id === note.folderId)?.name || 'Folder' : 'Quick Note'}
            </span>
          </div>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => insertFormatting('', '')}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-black/5 dark:hover:bg-white/5 transition"
            title="Undo"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertFormatting('', '')}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-black/5 dark:hover:bg-white/5 transition"
            title="Redo"
          >
            <RotateCw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setShowAIChatModal(true)}
            className="px-2.5 py-1.5 rounded-xl bg-[#4E33FF]/10 hover:bg-[#4E33FF]/20 text-[#4E33FF] dark:text-[#8b79ff] text-xs font-bold flex items-center gap-1.5 transition"
            title="Chat with Gemini about this note"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">AI Copilot</span>
          </button>

          <button
            type="button"
            onClick={() => updateField('isFavorite', !note.isFavorite)}
            className={`p-2 rounded-xl transition ${
              note.isFavorite
                ? 'text-amber-500 bg-amber-500/10'
                : 'text-slate-400 hover:bg-black/5 dark:hover:bg-white/5'
            }`}
            title={note.isFavorite ? 'Bookmarked' : 'Bookmark note'}
          >
            <Bookmark className={`w-4 h-4 ${note.isFavorite ? 'fill-amber-500' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => setShowBottomSheet(true)}
            className="p-2 rounded-xl text-slate-400 hover:bg-black/5 dark:hover:bg-white/5 transition"
            title="More Options"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onBack}
            className="px-3.5 py-1.5 bg-[#4E33FF] hover:bg-[#4329e4] text-white rounded-xl text-xs font-extrabold flex items-center gap-1 shadow-md shadow-blue-500/20 transition"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Done</span>
          </button>
        </div>
      </div>

      {/* Note Body Canvas */}
      <div className="max-w-3xl w-full mx-auto px-4 sm:px-6 py-6 flex-1 space-y-5">
        {/* Note Metadata Banner */}
        <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <span>{note.date}</span>
            <span>•</span>
            <span>{characterCount} characters</span>
            <span>•</span>
            <span>{wordCount} words</span>
          </div>

          {note.isLocked && (
            <span className="flex items-center gap-1 text-amber-500 font-bold bg-amber-500/10 px-2 py-0.5 rounded-md">
              <Lock className="w-3 h-3" /> Locked
            </span>
          )}
        </div>

        {/* Title Input */}
        <input
          type="text"
          value={note.title}
          onChange={(e) => updateField('title', e.target.value)}
          placeholder="Note Title"
          className="w-full text-2xl sm:text-3xl font-black tracking-tight bg-transparent border-none focus:outline-none placeholder-slate-400 leading-tight"
        />

        {/* Tags / Categories Selector Chips */}
        <div className="flex items-center gap-1.5 flex-wrap pt-1 pb-2">
          {PRESET_TAGS.map((tag) => {
            const isSelected = note.tag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => updateField('tag', isSelected ? '' : tag)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                  isSelected
                    ? 'bg-[#4E33FF] text-white shadow-sm shadow-blue-500/20'
                    : isDarkMode
                    ? 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
                    : 'bg-slate-200/70 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {tag}
              </button>
            );
          })}

          {showNewTagInput ? (
            <div className="flex items-center gap-1">
              <input
                type="text"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                placeholder="Tag name"
                className={`px-2.5 py-1 rounded-xl text-xs border focus:outline-none ${
                  isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                }`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newTagInput.trim()) {
                    updateField('tag', newTagInput.trim());
                    setShowNewTagInput(false);
                    setNewTagInput('');
                  }
                }}
              />
              <button
                onClick={() => {
                  if (newTagInput.trim()) updateField('tag', newTagInput.trim());
                  setShowNewTagInput(false);
                  setNewTagInput('');
                }}
                className="p-1 rounded-lg bg-[#4E33FF] text-white text-xs"
              >
                <Check className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowNewTagInput(true)}
              className={`p-1.5 rounded-xl border border-dashed text-xs flex items-center gap-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 ${
                isDarkMode ? 'border-slate-700' : 'border-slate-300'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tag</span>
            </button>
          )}
        </div>

        {/* Attached Images Grid */}
        {note.images && note.images.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {note.images.map((imgUrl, idx) => (
              <div key={idx} className="relative rounded-2xl overflow-hidden group shadow-md bg-slate-900/10 max-h-72">
                <img
                  src={imgUrl}
                  alt="Attachment"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <button
                  type="button"
                  onClick={() => removeImage(idx)}
                  className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-red-600 text-white rounded-full backdrop-blur-xs transition"
                  title="Remove image"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Attached Sketch */}
        {note.sketchData && (
          <div className="relative rounded-2xl overflow-hidden border p-2 bg-white/70 dark:bg-black/40 dark:border-slate-800">
            <img src={note.sketchData} alt="Sketch" className="max-h-64 mx-auto object-contain rounded-xl" />
            <button
              type="button"
              onClick={() => updateField('sketchData', undefined)}
              className="absolute top-3 right-3 p-1.5 bg-black/60 hover:bg-red-600 text-white rounded-full transition"
              title="Remove sketch"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Interactive Sketch Modal/Pad if active */}
        {showSketchPad && (
          <SketchCanvas
            initialData={note.sketchData}
            onSave={(dataUrl) => {
              updateField('sketchData', dataUrl);
              setShowSketchPad(false);
            }}
            onCancel={() => setShowSketchPad(false)}
            isDarkMode={isDarkMode}
          />
        )}

        {/* Voice Memo Recorder Box */}
        {(showAudioRecorder || note.audio) && (
          <AudioRecorder
            initialAudio={note.audio}
            onSave={(audio) => updateField('audio', audio)}
            onDelete={() => {
              updateField('audio', undefined);
              setShowAudioRecorder(false);
            }}
            isDarkMode={isDarkMode}
          />
        )}

        {/* AI Productivity & Grounding Toolbar */}
        <AIToolsBar
          note={note}
          content={note.content}
          title={note.title}
          isDarkMode={isDarkMode}
          onApplyContent={(newContent) => updateField('content', newContent)}
          onApplyTitle={(newTitle) => updateField('title', newTitle)}
          onApplyTags={(tags) => updateField('hashtags', tags)}
          onAddChecklistItems={(items) => {
            const newItems = items.map((text) => ({
              id: 'c_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
              text,
              completed: false,
            }));
            updateField('checklistItems', [...note.checklistItems, ...newItems]);
          }}
        />

        {/* Main Rich Description / Text Area */}
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={note.content}
            onChange={(e) => {
              const val = e.target.value;
              updateField('content', val);
              // Check if user just typed @
              if (val.endsWith('@')) {
                setShowMentionsMenu(true);
              }
            }}
            placeholder="Write your note here... Use #tags to organize or @mentions to connect items."
            rows={10}
            style={{ textAlign }}
            className={`w-full bg-transparent border-none resize-none focus:outline-none text-base sm:text-lg leading-relaxed placeholder-slate-400 ${
              isDarkMode ? 'text-slate-100' : 'text-slate-800'
            }`}
          />

          {/* Mentions Dropdown Popup matching image 5/8 */}
          {showMentionsMenu && (
            <div className={`absolute bottom-full left-0 mb-2 w-72 rounded-2xl p-2 shadow-xl border z-20 ${
              isDarkMode ? 'bg-[#181B26] border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}>
              <div className="flex items-center justify-between px-2 py-1 mb-1 text-[11px] font-bold text-slate-400">
                <span>MENTION CONTACT OR FILE</span>
                <button onClick={() => setShowMentionsMenu(false)}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-1">
                {SAMPLE_MENTIONS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => insertMention(m.name)}
                    className={`w-full px-3 py-2 rounded-xl text-left text-xs font-semibold flex items-center justify-between transition ${
                      isDarkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[#4E33FF]">@</span>
                      <span>{m.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-400">{m.role}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Interactive Checklist Section */}
        <div className={`rounded-3xl p-5 border space-y-3 ${
          isDarkMode ? 'bg-slate-900/40 border-slate-800/80' : 'bg-slate-50/80 border-slate-200/80'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-sm">
              <CheckSquare className="w-4 h-4 text-[#4E33FF]" />
              <span>Checklist Items</span>
              <span className="text-xs text-slate-400">
                ({note.checklistItems.filter((i) => i.completed).length}/{note.checklistItems.length})
              </span>
            </div>
          </div>

          {/* Checklist list */}
          <div className="space-y-2">
            {note.checklistItems.map((item) => (
              <div
                key={item.id}
                className={`flex items-center justify-between p-2.5 rounded-2xl transition ${
                  item.completed
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : isDarkMode
                    ? 'bg-slate-800/60 text-slate-200'
                    : 'bg-white text-slate-800 shadow-xs'
                }`}
              >
                <div
                  onClick={() => toggleChecklistItem(item.id)}
                  className="flex items-center gap-3 cursor-pointer flex-1"
                >
                  {item.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-400 flex-shrink-0" />
                  )}
                  <span className={`text-sm font-medium ${item.completed ? 'line-through opacity-70' : ''}`}>
                    {item.text}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => removeChecklistItem(item.id)}
                  className="p-1 text-slate-400 hover:text-red-500 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Add item input */}
          <form onSubmit={addChecklistItem} className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={newChecklistText}
              onChange={(e) => setNewChecklistText(e.target.value)}
              placeholder="Add checklist item..."
              className={`flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm border focus:outline-none focus:ring-2 focus:ring-[#4E33FF] ${
                isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
              }`}
            />
            <button
              type="submit"
              disabled={!newChecklistText.trim()}
              className="px-4 py-2.5 bg-[#4E33FF] disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </form>
        </div>
      </div>

      {/* Sticky Formatting Toolbar (Above Keyboard) matching image 8 */}
      <div className={`fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-lg px-4 py-3 flex items-center justify-between overflow-x-auto scrollbar-none shadow-2xl ${
        isDarkMode ? 'bg-[#181B26]/95 border-slate-800' : 'bg-white/95 border-slate-200'
      }`}>
        <div className="flex items-center gap-1 sm:gap-2 max-w-4xl mx-auto w-full justify-between">
          {/* Styling buttons */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => insertFormatting('**', '**')}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-black/5 dark:hover:bg-white/10 font-bold"
              title="Bold"
            >
              <Bold className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertFormatting('*', '*')}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-black/5 dark:hover:bg-white/10 italic"
              title="Italic"
            >
              <Italic className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertFormatting('__', '__')}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-black/5 dark:hover:bg-white/10 underline"
              title="Underline"
            >
              <UnderlineIcon className="w-4 h-4" />
            </button>
          </div>

          <div className="h-5 w-px bg-slate-300 dark:bg-slate-700" />

          {/* Alignment */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setTextAlign('left')}
              className={`p-2 rounded-xl ${textAlign === 'left' ? 'text-[#4E33FF] bg-[#4E33FF]/10' : 'text-slate-500 dark:text-slate-400'}`}
              title="Align Left"
            >
              <AlignLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setTextAlign('center')}
              className={`p-2 rounded-xl ${textAlign === 'center' ? 'text-[#4E33FF] bg-[#4E33FF]/10' : 'text-slate-500 dark:text-slate-400'}`}
              title="Align Center"
            >
              <AlignCenter className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setTextAlign('right')}
              className={`p-2 rounded-xl ${textAlign === 'right' ? 'text-[#4E33FF] bg-[#4E33FF]/10' : 'text-slate-500 dark:text-slate-400'}`}
              title="Align Right"
            >
              <AlignRight className="w-4 h-4" />
            </button>
          </div>

          <div className="h-5 w-px bg-slate-300 dark:bg-slate-700" />

          {/* Media & Tools */}
          <div className="flex items-center gap-1">
            <label className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer" title="Add Image">
              <ImageIcon className="w-4 h-4" />
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>

            <button
              type="button"
              onClick={() => setShowSketchPad(!showSketchPad)}
              className={`p-2 rounded-xl ${showSketchPad ? 'text-[#4E33FF] bg-[#4E33FF]/10' : 'text-slate-500 dark:text-slate-400'}`}
              title="Sketch Pad"
            >
              <PenTool className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowAudioRecorder(!showAudioRecorder)}
              className={`p-2 rounded-xl ${showAudioRecorder ? 'text-[#4E33FF] bg-[#4E33FF]/10' : 'text-slate-500 dark:text-slate-400'}`}
              title="Voice Memo"
            >
              <Mic className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowBottomSheet(true)}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-black/5 dark:hover:bg-white/10"
              title="Card Color & Settings"
            >
              <Palette className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Sheet Menu */}
      <BottomSheetMenu
        isOpen={showBottomSheet}
        onClose={() => setShowBottomSheet(false)}
        note={note}
        folders={folders}
        onColorChange={(color) => updateField('color', color)}
        onDelete={() => {
          onDelete(note.id);
          onBack();
        }}
        onDuplicate={() => {
          const dup: Note = {
            ...note,
            id: 'note_' + Date.now(),
            title: note.title + ' (Copy)',
            updatedAt: Date.now(),
          };
          onSave(dup);
        }}
        onShare={onOpenShareModal}
        onToggleLock={onOpenLockModal}
        onFolderChange={(folderId) => updateField('folderId', folderId)}
        isDarkMode={isDarkMode}
      />

      {/* Gemini AI Copilot Chat Modal */}
      <AIChatModal
        isOpen={showAIChatModal}
        onClose={() => setShowAIChatModal(false)}
        isDarkMode={isDarkMode}
        activeNote={note}
        onInsertToNote={(text) => {
          const current = note.content;
          updateField('content', current ? `${current}\n\n${text}` : text);
        }}
      />
    </div>
  );
}
