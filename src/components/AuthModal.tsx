import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  User as UserIcon, 
  LogOut, 
  Cloud, 
  CloudOff, 
  ShieldCheck, 
  Sparkles, 
  Loader2, 
  CheckCircle2,
  FolderGit2
} from 'lucide-react';
import { loginWithGoogle, logoutUser, User } from '../lib/firebase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  currentUser: User | null;
  totalNotesCount: number;
  isSyncing: boolean;
  onSyncManual: () => void;
}

export function AuthModal({
  isOpen,
  onClose,
  isDarkMode,
  currentUser,
  totalNotesCount,
  isSyncing,
  onSyncManual,
}: AuthModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      await loginWithGoogle();
      onClose();
    } catch (err: any) {
      console.error('Login error:', err);
      setErrorMessage(err.message || 'Google sign-in failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await logoutUser();
      onClose();
    } catch (err: any) {
      console.error('Logout error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className={`w-full max-w-md rounded-3xl p-6 shadow-2xl border ${
            isDarkMode ? 'bg-[#131722] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-black/5 dark:border-white/5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-linear-to-tr from-[#4E33FF] to-blue-500 text-white flex items-center justify-center shadow-xs">
                <Cloud className="w-4 h-4" />
              </div>
              <h3 className="font-extrabold text-base tracking-tight">Firebase Cloud Account</h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-slate-400 hover:text-slate-600 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="py-6 text-center space-y-4">
            {currentUser ? (
              /* Logged In State */
              <div className="space-y-4">
                <div className="relative inline-block">
                  <img
                    src={currentUser.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80'}
                    alt={currentUser.displayName || 'User'}
                    className="w-20 h-20 rounded-full mx-auto object-cover ring-4 ring-[#4E33FF]/30 shadow-md"
                  />
                  <span className="w-5 h-5 rounded-full bg-emerald-500 border-2 border-white dark:border-[#131722] absolute bottom-0 right-0 flex items-center justify-center text-white text-[10px]">
                    ✓
                  </span>
                </div>

                <div>
                  <h4 className="font-extrabold text-lg tracking-tight">
                    {currentUser.displayName || 'Authenticated User'}
                  </h4>
                  <p className="text-xs text-slate-400 font-medium">
                    {currentUser.email}
                  </p>
                </div>

                {/* Firestore Sync Stats */}
                <div className={`p-4 rounded-2xl border text-left flex items-center justify-between ${
                  isDarkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-slate-50 border-slate-200/80'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold">Cloud Firestore Sync</p>
                      <p className="text-[11px] text-slate-400">
                        {totalNotesCount} notes safely stored in Firestore
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onSyncManual}
                    disabled={isSyncing}
                    className="px-3 py-1.5 rounded-full bg-[#4E33FF]/10 hover:bg-[#4E33FF]/20 text-[#4E33FF] dark:text-[#8b79ff] text-xs font-bold transition"
                  >
                    {isSyncing ? 'Syncing...' : 'Sync Now'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoading}
                  className={`w-full py-3 rounded-full text-xs font-bold border transition flex items-center justify-center gap-2 ${
                    isDarkMode
                      ? 'border-slate-800 text-rose-400 hover:bg-rose-500/10'
                      : 'border-slate-200 text-rose-600 hover:bg-rose-50'
                  }`}
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              /* Logged Out / Guest Mode State */
              <div className="space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-linear-to-tr from-[#4E33FF]/15 to-indigo-500/15 text-[#4E33FF] flex items-center justify-center mx-auto shadow-inner">
                  <Cloud className="w-8 h-8" />
                </div>

                <div className="space-y-1">
                  <h4 className="font-extrabold text-lg tracking-tight">
                    Sync Notes with Google & Firebase
                  </h4>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                    Sign in with Google to securely store all your notes, checklists, and sketches in Firestore with automatic real-time cloud backup.
                  </p>
                </div>

                {errorMessage && (
                  <p className="text-xs text-rose-500 bg-rose-500/10 p-2.5 rounded-xl">
                    {errorMessage}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleLogin}
                  disabled={isLoading}
                  className="w-full py-3.5 px-4 rounded-full bg-[#4E33FF] hover:bg-[#4329e4] text-white text-xs font-bold shadow-lg shadow-[#4E33FF]/25 flex items-center justify-center gap-3 transition"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      {/* Google G Logo SVG */}
                      <svg className="w-4 h-4" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.16 0 9.97 0 12s.45 3.84 1.25 5.42l4.03-3.15z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                        />
                      </svg>
                      <span>Continue with Google</span>
                    </>
                  )}
                </button>

                <div className="pt-2 flex items-center justify-center gap-2 text-[11px] text-slate-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Secured by Firebase Firestore Authentication</span>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
