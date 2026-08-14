import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Unlock, KeyRound, X, Check, ShieldCheck } from 'lucide-react';

interface LockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (pin: string) => void;
  isUnlockedMode?: boolean;
  correctPin?: string;
  isDarkMode: boolean;
}

export function LockModal({
  isOpen,
  onClose,
  onConfirm,
  isUnlockedMode = false,
  correctPin,
  isDarkMode,
}: LockModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) {
      setError('Please enter a 4-digit passcode');
      return;
    }
    if (correctPin && pin !== correctPin) {
      setError('Incorrect passcode! Please try again.');
      return;
    }
    onConfirm(pin);
    setPin('');
    setError('');
    onClose();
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
              {isUnlockedMode ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <h3 className="text-lg font-black tracking-tight mb-1">
            {isUnlockedMode ? 'Unlock Protected Note' : 'Set Note Passcode'}
          </h3>
          <p className="text-xs text-slate-400 mb-5">
            {isUnlockedMode
              ? 'Enter the 4-digit PIN code to view this note content.'
              : 'Set a secret PIN code to lock and encrypt this note.'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value);
                    setError('');
                  }}
                  placeholder="Enter PIN (e.g. 1234)"
                  autoFocus
                  className={`w-full pl-10 pr-4 py-3 rounded-2xl text-sm font-mono tracking-widest border transition focus:outline-none focus:ring-2 focus:ring-[#4E33FF] ${
                    isDarkMode
                      ? 'bg-slate-900/80 border-slate-700 text-white placeholder-slate-500'
                      : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                  }`}
                />
              </div>
              {error && <p className="text-xs text-red-500 font-semibold mt-1.5">{error}</p>}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition ${
                  isDarkMode ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-[#4E33FF] hover:bg-[#4329e4] text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                {isUnlockedMode ? 'Unlock Note' : 'Save Passcode'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
