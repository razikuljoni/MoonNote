import React, { useState, useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { 
  Wifi, 
  Battery, 
  Signal, 
  Plus, 
  FolderPlus, 
  FileText, 
  Sparkles, 
  Layers, 
  Tag as TagIcon,
  CheckCircle2,
  Lock,
  ArrowRight,
  Cloud,
  Radio
} from 'lucide-react';
import { 
  Note, 
  Folder, 
  NoteColor, 
  ViewMode, 
  SortOption, 
  DeviceFrame,
  ChecklistItem 
} from './types';
import { INITIAL_NOTES, INITIAL_FOLDERS, PRESET_TAGS } from './data/initialData';
import { Navbar } from './components/Navbar';
import { NoteCard } from './components/NoteCard';
import { NoteEditor } from './components/NoteEditor';
import { FolderView } from './components/FolderView';
import { BottomNav, MainTab } from './components/BottomNav';
import { BottomSheetMenu } from './components/BottomSheetMenu';
import { LockModal } from './components/LockModal';
import { ShareModal } from './components/ShareModal';
import { AIChatModal } from './components/AIChatModal';
import { LiveVoiceModal } from './components/LiveVoiceModal';
import { AuthModal } from './components/AuthModal';
import { 
  auth, 
  db, 
  onAuthStateChanged, 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  getDocs, 
  onSnapshot,
  User 
} from './lib/firebase';

export default function App() {
  // Authentication & Cloud Sync State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [showGlobalAIChatModal, setShowGlobalAIChatModal] = useState<boolean>(false);
  const [showLiveVoiceModal, setShowLiveVoiceModal] = useState<boolean>(false);

  // Persistence State
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem('moonnote_notes');
    return saved ? JSON.parse(saved) : INITIAL_NOTES;
  });

  const [folders, setFolders] = useState<Folder[]>(() => {
    const saved = localStorage.getItem('moonnote_folders');
    return saved ? JSON.parse(saved) : INITIAL_FOLDERS;
  });

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('moonnote_theme');
    return saved === 'dark';
  });

  const [deviceFrame, setDeviceFrame] = useState<DeviceFrame>('mobile');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortOption, setSortOption] = useState<SortOption>('date-desc');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTag, setActiveTag] = useState<string>('All');
  
  // Navigation & Active View State
  const [activeTab, setActiveTab] = useState<MainTab>('notes');
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null);

  // Modals & Bottom Sheets
  const [bottomSheetNote, setBottomSheetNote] = useState<Note | null>(null);
  const [lockModalTarget, setLockModalTarget] = useState<{ note: Note; isUnlocking: boolean } | null>(null);
  const [shareModalNote, setShareModalNote] = useState<Note | null>(null);

  // Firebase Auth Listener & Firestore Live Sync
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        setIsSyncing(true);
        try {
          // Sync existing local notes to Firestore if needed
          const notesRef = collection(db, 'users', user.uid, 'notes');
          const snapshot = await getDocs(notesRef);
          
          if (snapshot.empty && notes.length > 0) {
            // First time cloud user: upload initial/local notes
            for (const n of notes) {
              await setDoc(doc(db, 'users', user.uid, 'notes', n.id), { ...n, userId: user.uid });
            }
            for (const f of folders) {
              await setDoc(doc(db, 'users', user.uid, 'folders', f.id), { ...f, userId: user.uid });
            }
          }
        } catch (e) {
          console.warn('Firestore initial sync note:', e);
        } finally {
          setIsSyncing(false);
        }
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // Subscribe to real-time Firestore updates when logged in
  useEffect(() => {
    if (!currentUser) return;

    const notesCol = collection(db, 'users', currentUser.uid, 'notes');
    const foldersCol = collection(db, 'users', currentUser.uid, 'folders');

    const unsubNotes = onSnapshot(notesCol, (snapshot) => {
      if (!snapshot.empty) {
        const cloudNotes: Note[] = [];
        snapshot.forEach((docSnap) => {
          cloudNotes.push(docSnap.data() as Note);
        });
        setNotes(cloudNotes);
      }
    });

    const unsubFolders = onSnapshot(foldersCol, (snapshot) => {
      if (!snapshot.empty) {
        const cloudFolders: Folder[] = [];
        snapshot.forEach((docSnap) => {
          cloudFolders.push(docSnap.data() as Folder);
        });
        setFolders(cloudFolders);
      }
    });

    return () => {
      unsubNotes();
      unsubFolders();
    };
  }, [currentUser]);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('moonnote_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('moonnote_folders', JSON.stringify(folders));
  }, [folders]);

  useEffect(() => {
    localStorage.setItem('moonnote_theme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Cloud Firestore Sync Helper for Individual Note
  const syncNoteToFirestore = async (noteToSync: Note) => {
    if (!currentUser) return;
    try {
      await setDoc(doc(db, 'users', currentUser.uid, 'notes', noteToSync.id), {
        ...noteToSync,
        userId: currentUser.uid,
      });
    } catch (e) {
      console.warn('Cloud sync error:', e);
    }
  };

  const deleteNoteFromFirestore = async (noteId: string) => {
    if (!currentUser) return;
    try {
      await deleteDoc(doc(db, 'users', currentUser.uid, 'notes', noteId));
    } catch (e) {
      console.warn('Cloud delete error:', e);
    }
  };

  const syncFolderToFirestore = async (folderToSync: Folder) => {
    if (!currentUser) return;
    try {
      await setDoc(doc(db, 'users', currentUser.uid, 'folders', folderToSync.id), {
        ...folderToSync,
        userId: currentUser.uid,
      });
    } catch (e) {
      console.warn('Cloud folder sync error:', e);
    }
  };

  const deleteFolderFromFirestore = async (folderId: string) => {
    if (!currentUser) return;
    try {
      await deleteDoc(doc(db, 'users', currentUser.uid, 'folders', folderId));
    } catch (e) {
      console.warn('Cloud folder delete error:', e);
    }
  };

  // Manual Sync
  const handleManualSync = async () => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    setIsSyncing(true);
    try {
      for (const n of notes) {
        await syncNoteToFirestore(n);
      }
      for (const f of folders) {
        await syncFolderToFirestore(f);
      }
    } finally {
      setIsSyncing(false);
    }
  };

  // Note CRUD Operations
  const handleSaveNote = (updatedNote: Note) => {
    setNotes((prev) => {
      const exists = prev.some((n) => n.id === updatedNote.id);
      if (exists) {
        return prev.map((n) => (n.id === updatedNote.id ? updatedNote : n));
      }
      return [updatedNote, ...prev];
    });
    if (selectedNote && selectedNote.id === updatedNote.id) {
      setSelectedNote(updatedNote);
    }
    syncNoteToFirestore(updatedNote);
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (selectedNote && selectedNote.id === id) {
      setSelectedNote(null);
    }
    if (bottomSheetNote && bottomSheetNote.id === id) {
      setBottomSheetNote(null);
    }
    deleteNoteFromFirestore(id);
  };

  const handleDuplicateNote = (noteToDuplicate: Note) => {
    const newNote: Note = {
      ...noteToDuplicate,
      id: 'note_' + Date.now(),
      title: noteToDuplicate.title + ' (Copy)',
      date: 'Just now',
      updatedAt: Date.now(),
    };
    setNotes((prev) => [newNote, ...prev]);
    syncNoteToFirestore(newNote);
  };

  const handleToggleFavorite = (noteId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotes((prev) =>
      prev.map((n) => {
        if (n.id === noteId) {
          const updated = { ...n, isFavorite: !n.isFavorite, updatedAt: Date.now() };
          syncNoteToFirestore(updated);
          return updated;
        }
        return n;
      })
    );
  };

  const handleToggleChecklistItem = (noteId: string, itemId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotes((prev) =>
      prev.map((n) => {
        if (n.id !== noteId) return n;
        const updatedItems = n.checklistItems.map((item) =>
          item.id === itemId ? { ...item, completed: !item.completed } : item
        );
        const updated = { ...n, checklistItems: updatedItems, updatedAt: Date.now() };
        syncNoteToFirestore(updated);
        return updated;
      })
    );
  };

  // Folder CRUD
  const handleCreateFolder = (name: string, color: string, description: string) => {
    const newFolder: Folder = {
      id: 'folder_' + Date.now(),
      name,
      icon: 'Folder',
      color,
      description,
      createdAt: Date.now(),
    };
    setFolders((prev) => [...prev, newFolder]);
    syncFolderToFirestore(newFolder);
  };

  const handleUpdateFolder = (id: string, name: string, color: string, description: string) => {
    setFolders((prev) =>
      prev.map((f) => {
        if (f.id === id) {
          const updated = { ...f, name, color, description };
          syncFolderToFirestore(updated);
          return updated;
        }
        return f;
      })
    );
  };

  const handleDeleteFolder = (id: string) => {
    setFolders((prev) => prev.filter((f) => f.id !== id));
    // Reset folder assignment on notes
    setNotes((prev) =>
      prev.map((n) => (n.folderId === id ? { ...n, folderId: undefined } : n))
    );
    if (selectedFolder && selectedFolder.id === id) {
      setSelectedFolder(null);
    }
    deleteFolderFromFirestore(id);
  };

  // Quick Action Note Creators
  const createNewNote = (type: Note['noteType'] = 'general', folderId?: string, initialData?: Partial<Note>) => {
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const newNote: Note = {
      id: 'note_' + Date.now(),
      title: initialData?.title || '',
      content: initialData?.content || '',
      date: formattedDate,
      updatedAt: Date.now(),
      folderId: folderId || selectedFolder?.id,
      tag: initialData?.tag || (activeTag !== 'All' && activeTag !== 'Favorite' && activeTag !== 'To-do lists' ? activeTag : 'Personal'),
      color: 'default',
      isFavorite: false,
      isPinned: false,
      isLocked: false,
      noteType: type,
      checklistItems: initialData?.checklistItems || (type === 'checklist' ? [
        { id: 'c1', text: 'First task item', completed: false }
      ] : []),
      images: [],
      hashtags: initialData?.hashtags || [],
      mentions: [],
    };

    setNotes((prev) => [newNote, ...prev]);
    setSelectedNote(newNote);
    syncNoteToFirestore(newNote);
  };

  // Open Protected Note with Pin
  const handleNoteClick = (note: Note) => {
    if (note.isLocked) {
      setLockModalTarget({ note, isUnlocking: true });
    } else {
      setSelectedNote(note);
    }
  };

  // Filter & Sort Notes
  const filteredNotes = useMemo(() => {
    let list = [...notes];

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.tag.toLowerCase().includes(q) ||
        n.hashtags.some((h) => h.toLowerCase().includes(q)) ||
        n.checklistItems.some((c) => c.text.toLowerCase().includes(q))
      );
    }

    // Tag filter
    if (activeTag === 'Favorite') {
      list = list.filter((n) => n.isFavorite);
    } else if (activeTag === 'To-do lists') {
      list = list.filter((n) => n.noteType === 'checklist' || n.checklistItems.length > 0);
    } else if (activeTag !== 'All') {
      list = list.filter((n) => n.tag.toLowerCase() === activeTag.toLowerCase());
    }

    // Sorting
    list.sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      if (sortOption === 'date-desc') return b.updatedAt - a.updatedAt;
      if (sortOption === 'date-asc') return a.updatedAt - b.updatedAt;
      if (sortOption === 'title-asc') return a.title.localeCompare(b.title);
      if (sortOption === 'title-desc') return b.title.localeCompare(a.title);
      return 0;
    });

    return list;
  }, [notes, searchQuery, activeTag, sortOption]);

  // If in Note Editor Mode
  if (selectedNote) {
    return (
      <div className={`min-h-screen ${isDarkMode ? 'bg-[#0F172A]' : 'bg-[#F8FAFC]'} flex justify-center`}>
        <div className={`w-full ${deviceFrame === 'mobile' ? 'max-w-md min-h-screen shadow-2xl border-x border-black/5 dark:border-white/5' : 'max-w-5xl px-4'}`}>
          <NoteEditor
            note={selectedNote}
            folders={folders}
            onSave={handleSaveNote}
            onDelete={handleDeleteNote}
            onBack={() => setSelectedNote(null)}
            isDarkMode={isDarkMode}
            onOpenLockModal={() => setLockModalTarget({ note: selectedNote, isUnlocking: false })}
            onOpenShareModal={() => setShareModalNote(selectedNote)}
          />
        </div>

        {/* Lock Modal */}
        {lockModalTarget && (
          <LockModal
            isOpen={true}
            onClose={() => setLockModalTarget(null)}
            isUnlockedMode={lockModalTarget.isUnlocking}
            correctPin={lockModalTarget.note.pinCode}
            onConfirm={(pin) => {
              if (!lockModalTarget.isUnlocking) {
                // Set lock
                const updated: Note = {
                  ...lockModalTarget.note,
                  isLocked: true,
                  pinCode: pin,
                };
                handleSaveNote(updated);
              }
            }}
            isDarkMode={isDarkMode}
          />
        )}

        {/* Share Modal */}
        {shareModalNote && (
          <ShareModal
            isOpen={true}
            onClose={() => setShareModalNote(null)}
            note={shareModalNote}
            isDarkMode={isDarkMode}
          />
        )}
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDarkMode ? 'bg-[#0B0F17] text-slate-100' : 'bg-[#F1F5F9] text-slate-900'
    } py-0 sm:py-6 flex justify-center items-center`}>
      {/* Device Frame Wrapper (Mobile Frame or Full Responsive Screen) */}
      <div className={`w-full transition-all duration-300 ${
        deviceFrame === 'mobile'
          ? 'max-w-[420px] rounded-none sm:rounded-[40px] shadow-2xl overflow-hidden border-0 sm:border-[8px] sm:border-slate-800 dark:sm:border-slate-800 relative bg-[#F8FAFC] dark:bg-[#111319]'
          : 'max-w-6xl px-4 sm:px-8 py-6 rounded-none sm:rounded-3xl min-h-screen bg-[#F8FAFC] dark:bg-[#111319] shadow-sm'
      }`}>
        {/* Mobile Device Notch & Status Bar (in mobile frame mode) */}
        {deviceFrame === 'mobile' && (
          <div className="pt-3 px-6 flex items-center justify-between text-xs font-bold select-none text-slate-900 dark:text-white">
            <span>9:41</span>
            <div className="w-24 h-4 bg-black rounded-full mx-auto -mt-1 hidden sm:block" />
            <div className="flex items-center gap-1.5">
              <Signal className="w-3.5 h-3.5" />
              <Wifi className="w-3.5 h-3.5" />
              <Battery className="w-4 h-4" />
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="p-4 sm:p-6 pb-28 min-h-[85vh]">
          {/* Header & Search Bar */}
          <Navbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            isDarkMode={isDarkMode}
            onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
            viewMode={viewMode}
            onToggleViewMode={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            sortOption={sortOption}
            onSortChange={setSortOption}
            activeTag={activeTag}
            onSelectTag={setActiveTag}
            tags={PRESET_TAGS}
            deviceFrame={deviceFrame}
            onToggleDeviceFrame={setDeviceFrame}
            totalNotesCount={notes.length}
            currentUser={currentUser}
            onOpenAuthModal={() => setShowAuthModal(true)}
            onOpenAIChatModal={() => setShowGlobalAIChatModal(true)}
            onOpenLiveVoiceModal={() => setShowLiveVoiceModal(true)}
            isSyncing={isSyncing}
          />

          {/* Active Tab View */}
          <div className="mt-5">
            {activeTab === 'folders' ? (
              <FolderView
                folders={folders}
                notes={notes}
                selectedFolder={selectedFolder}
                onSelectFolder={setSelectedFolder}
                onCreateFolder={handleCreateFolder}
                onUpdateFolder={handleUpdateFolder}
                onDeleteFolder={handleDeleteFolder}
                onSelectNote={handleNoteClick}
                onToggleFavorite={handleToggleFavorite}
                onOptionsClick={(note, e) => {
                  e.stopPropagation();
                  setBottomSheetNote(note);
                }}
                onToggleChecklistItem={handleToggleChecklistItem}
                onQuickDeleteNote={(noteId, e) => {
                  e.stopPropagation();
                  handleDeleteNote(noteId);
                }}
                onNewNoteInFolder={(folderId) => createNewNote('general', folderId)}
                isDarkMode={isDarkMode}
                viewMode={viewMode}
              />
            ) : (
              /* All Notes Grid / List */
              <div>
                {filteredNotes.length === 0 ? (
                  <div className={`p-12 text-center rounded-3xl border ${
                    isDarkMode ? 'bg-slate-900/40 border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500 shadow-xs'
                  }`}>
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-30 text-[#4E33FF]" />
                    <h3 className="text-base font-bold mb-1 text-slate-800 dark:text-white">
                      {searchQuery ? 'No matching notes found' : 'No notes in this category'}
                    </h3>
                    <p className="text-xs mb-4">
                      {searchQuery
                        ? 'Try searching with different keywords or clear the filter.'
                        : 'Tap the + button below to create your first note.'}
                    </p>
                    <button
                      onClick={() => createNewNote('general')}
                      className="px-4 py-2 bg-[#4E33FF] hover:bg-[#4329e4] text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/25 transition"
                    >
                      Add New Note
                    </button>
                  </div>
                ) : (
                  <div className={
                    viewMode === 'grid'
                      ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-start'
                      : 'space-y-3'
                  }>
                    {filteredNotes.map((note) => (
                      <NoteCard
                        key={note.id}
                        note={note}
                        onClick={() => handleNoteClick(note)}
                        onToggleFavorite={(e) => handleToggleFavorite(note.id, e)}
                        onOptionsClick={(e) => {
                          e.stopPropagation();
                          setBottomSheetNote(note);
                        }}
                        onToggleChecklistItem={(itemId, e) => handleToggleChecklistItem(note.id, itemId, e)}
                        onDeleteQuick={(e) => {
                          e.stopPropagation();
                          handleDeleteNote(note.id);
                        }}
                        isDarkMode={isDarkMode}
                        viewMode={viewMode}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Home Bar Pill Indicator */}
        {deviceFrame === 'mobile' && (
          <div className="w-32 h-1 bg-slate-400/40 dark:bg-slate-600/40 rounded-full mx-auto mb-2" />
        )}

        {/* Floating Bottom Navigation Bar */}
        <BottomNav
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            if (tab === 'folders') setSelectedFolder(null);
          }}
          onNewNote={() => createNewNote('general')}
          onNewVoiceNote={() => setShowLiveVoiceModal(true)}
          onNewImageNote={() => createNewNote('general')}
          onNewSketchNote={() => createNewNote('sketch')}
          isDarkMode={isDarkMode}
        />

        {/* Bottom Sheet Menu for Options & Color Picker */}
        {bottomSheetNote && (
          <BottomSheetMenu
            isOpen={true}
            onClose={() => setBottomSheetNote(null)}
            note={bottomSheetNote}
            folders={folders}
            onColorChange={(color) => {
              const updated: Note = { ...bottomSheetNote, color };
              handleSaveNote(updated);
              setBottomSheetNote(updated);
            }}
            onDelete={() => handleDeleteNote(bottomSheetNote.id)}
            onDuplicate={() => handleDuplicateNote(bottomSheetNote)}
            onShare={() => {
              setShareModalNote(bottomSheetNote);
              setBottomSheetNote(null);
            }}
            onToggleLock={() => {
              if (bottomSheetNote.isLocked) {
                // Unlock
                const updated: Note = { ...bottomSheetNote, isLocked: false, pinCode: undefined };
                handleSaveNote(updated);
                setBottomSheetNote(updated);
              } else {
                setLockModalTarget({ note: bottomSheetNote, isUnlocking: false });
                setBottomSheetNote(null);
              }
            }}
            onFolderChange={(folderId) => {
              const updated: Note = { ...bottomSheetNote, folderId };
              handleSaveNote(updated);
              setBottomSheetNote(updated);
            }}
            isDarkMode={isDarkMode}
          />
        )}

        {/* Lock / Unlock Modal */}
        {lockModalTarget && (
          <LockModal
            isOpen={true}
            onClose={() => setLockModalTarget(null)}
            isUnlockedMode={lockModalTarget.isUnlocking}
            correctPin={lockModalTarget.note.pinCode}
            onConfirm={(pin) => {
              if (lockModalTarget.isUnlocking) {
                setSelectedNote(lockModalTarget.note);
              } else {
                const updated: Note = {
                  ...lockModalTarget.note,
                  isLocked: true,
                  pinCode: pin,
                };
                handleSaveNote(updated);
              }
            }}
            isDarkMode={isDarkMode}
          />
        )}

        {/* Share Modal */}
        {shareModalNote && (
          <ShareModal
            isOpen={true}
            onClose={() => setShareModalNote(null)}
            note={shareModalNote}
            isDarkMode={isDarkMode}
          />
        )}

        {/* Global Gemini AI Copilot Chat Modal */}
        <AIChatModal
          isOpen={showGlobalAIChatModal}
          onClose={() => setShowGlobalAIChatModal(false)}
          isDarkMode={isDarkMode}
          onCreateNewNote={(title, content, tag) => {
            createNewNote('general', undefined, { title, content, tag });
            setShowGlobalAIChatModal(false);
          }}
        />

        {/* Gemini Live Voice Modal (gemini-3.1-flash-live-preview) */}
        <LiveVoiceModal
          isOpen={showLiveVoiceModal}
          onClose={() => setShowLiveVoiceModal(false)}
          isDarkMode={isDarkMode}
          onSaveAsNote={(title, content, tag, checklistItems) => {
            const parsedChecklist: ChecklistItem[] = (checklistItems || []).map((t, idx) => ({
              id: 'c_' + idx + '_' + Date.now(),
              text: t,
              completed: false,
            }));
            createNewNote(
              parsedChecklist.length > 0 ? 'checklist' : 'audio',
              undefined,
              {
                title,
                content,
                tag,
                checklistItems: parsedChecklist,
              }
            );
          }}
        />

        {/* Firebase Authentication & Cloud Sync Modal */}
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          isDarkMode={isDarkMode}
          currentUser={currentUser}
          totalNotesCount={notes.length}
          isSyncing={isSyncing}
          onSyncManual={handleManualSync}
        />
      </div>
    </div>
  );
}
