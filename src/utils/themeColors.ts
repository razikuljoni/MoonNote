import { NoteColor } from '../types';

export interface ColorScheme {
  id: NoteColor;
  label: string;
  dotColor: string;
  // Light mode styles
  lightBg: string;
  lightText: string;
  lightBorder: string;
  lightSecondaryText: string;
  lightChipBg: string;
  // Dark mode styles
  darkBg: string;
  darkText: string;
  darkBorder: string;
  darkSecondaryText: string;
  darkChipBg: string;
}

export const COLOR_SCHEMES: Record<NoteColor, ColorScheme> = {
  default: {
    id: 'default',
    label: 'Clean White',
    dotColor: '#E2E8F0',
    lightBg: 'bg-white',
    lightText: 'text-slate-900',
    lightBorder: 'border-slate-200/70',
    lightSecondaryText: 'text-slate-500',
    lightChipBg: 'bg-slate-100 text-slate-700',
    darkBg: 'bg-[#1E293B]',
    darkText: 'text-slate-100',
    darkBorder: 'border-slate-800',
    darkSecondaryText: 'text-slate-400',
    darkChipBg: 'bg-slate-800 text-slate-300',
  },
  blue: {
    id: 'blue',
    label: 'Electric Indigo',
    dotColor: '#4E33FF',
    lightBg: 'bg-[#4E33FF]',
    lightText: 'text-white',
    lightBorder: 'border-[#4E33FF]',
    lightSecondaryText: 'text-indigo-100',
    lightChipBg: 'bg-white/20 text-white',
    darkBg: 'bg-[#4E33FF]',
    darkText: 'text-white',
    darkBorder: 'border-indigo-600',
    darkSecondaryText: 'text-indigo-200',
    darkChipBg: 'bg-black/25 text-white',
  },
  yellow: {
    id: 'yellow',
    label: 'Soft Amber',
    dotColor: '#F59E0B',
    lightBg: 'bg-[#FEF9C3]',
    lightText: 'text-amber-950',
    lightBorder: 'border-amber-200/80',
    lightSecondaryText: 'text-amber-800/80',
    lightChipBg: 'bg-amber-200/70 text-amber-900',
    darkBg: 'bg-[#451A03]/60',
    darkText: 'text-amber-100',
    darkBorder: 'border-amber-900/60',
    darkSecondaryText: 'text-amber-300/80',
    darkChipBg: 'bg-amber-950/80 text-amber-200',
  },
  pink: {
    id: 'pink',
    label: 'Blush Rose',
    dotColor: '#EC4899',
    lightBg: 'bg-[#FCE7F3]',
    lightText: 'text-pink-950',
    lightBorder: 'border-pink-200/80',
    lightSecondaryText: 'text-pink-800/80',
    lightChipBg: 'bg-pink-200/70 text-pink-900',
    darkBg: 'bg-[#500724]/60',
    darkText: 'text-pink-100',
    darkBorder: 'border-pink-900/60',
    darkSecondaryText: 'text-pink-300/80',
    darkChipBg: 'bg-pink-950/80 text-pink-200',
  },
  teal: {
    id: 'teal',
    label: 'Aqua Teal',
    dotColor: '#14B8A6',
    lightBg: 'bg-[#CCFBF1]',
    lightText: 'text-teal-950',
    lightBorder: 'border-teal-200/80',
    lightSecondaryText: 'text-teal-800/80',
    lightChipBg: 'bg-teal-200/70 text-teal-900',
    darkBg: 'bg-[#042F2E]/60',
    darkText: 'text-teal-100',
    darkBorder: 'border-teal-900/60',
    darkSecondaryText: 'text-teal-300/80',
    darkChipBg: 'bg-teal-950/80 text-teal-200',
  },
  orange: {
    id: 'orange',
    label: 'Warm Peach',
    dotColor: '#F97316',
    lightBg: 'bg-[#FFEDD5]',
    lightText: 'text-orange-950',
    lightBorder: 'border-orange-200/80',
    lightSecondaryText: 'text-orange-800/80',
    lightChipBg: 'bg-orange-200/70 text-orange-900',
    darkBg: 'bg-[#431407]/60',
    darkText: 'text-orange-100',
    darkBorder: 'border-orange-900/60',
    darkSecondaryText: 'text-orange-300/80',
    darkChipBg: 'bg-orange-950/80 text-orange-200',
  },
  purple: {
    id: 'purple',
    label: 'Soft Violet',
    dotColor: '#8B5CF6',
    lightBg: 'bg-[#F3E8FF]',
    lightText: 'text-purple-950',
    lightBorder: 'border-purple-200/80',
    lightSecondaryText: 'text-purple-800/80',
    lightChipBg: 'bg-purple-200/70 text-purple-900',
    darkBg: 'bg-[#3B0764]/60',
    darkText: 'text-purple-100',
    darkBorder: 'border-purple-900/60',
    darkSecondaryText: 'text-purple-300/80',
    darkChipBg: 'bg-purple-950/80 text-purple-200',
  },
  dark: {
    id: 'dark',
    label: 'Midnight Slate',
    dotColor: '#334155',
    lightBg: 'bg-slate-900',
    lightText: 'text-white',
    lightBorder: 'border-slate-800',
    lightSecondaryText: 'text-slate-300',
    lightChipBg: 'bg-white/15 text-white',
    darkBg: 'bg-[#0B0F17]',
    darkText: 'text-white',
    darkBorder: 'border-slate-800',
    darkSecondaryText: 'text-slate-400',
    darkChipBg: 'bg-slate-800 text-slate-300',
  },
  green: {
    id: 'green',
    label: 'Mint Green',
    dotColor: '#10B981',
    lightBg: 'bg-[#DCFCE7]',
    lightText: 'text-emerald-950',
    lightBorder: 'border-emerald-200/80',
    lightSecondaryText: 'text-emerald-800/80',
    lightChipBg: 'bg-emerald-200/70 text-emerald-900',
    darkBg: 'bg-[#052E16]/60',
    darkText: 'text-emerald-100',
    darkBorder: 'border-emerald-900/60',
    darkSecondaryText: 'text-emerald-300/80',
    darkChipBg: 'bg-emerald-950/80 text-emerald-200',
  }
};
