import React from 'react';
import { motion } from 'motion/react';
import { 
  Heart, 
  MoreVertical, 
  CheckCircle2, 
  Circle, 
  Lock, 
  Sparkles, 
  ArrowUpRight,
  Trash2,
  Mic,
  PenTool
} from 'lucide-react';
import { Note } from '../types';
import { COLOR_SCHEMES } from '../utils/themeColors';

export interface NoteCardProps {
  key?: React.Key;
  note: Note;
  onClick: () => void;
  onToggleFavorite: (e: React.MouseEvent) => void;
  onOptionsClick: (e: React.MouseEvent) => void;
  onToggleChecklistItem?: (itemId: string, e: React.MouseEvent) => void;
  onDeleteQuick?: (e: React.MouseEvent) => void;
  isDarkMode: boolean;
  viewMode: 'grid' | 'list';
}

export function NoteCard({
  note,
  onClick,
  onToggleFavorite,
  onOptionsClick,
  onToggleChecklistItem,
  onDeleteQuick,
  isDarkMode,
  viewMode,
}: NoteCardProps) {
  const colorScheme = COLOR_SCHEMES[note.color] || COLOR_SCHEMES.default;
  const isCustomColor = note.color !== 'default';

  // Apply light/dark background and typography styles
  const cardBgClass = isDarkMode ? colorScheme.darkBg : colorScheme.lightBg;
  const cardTextClass = isDarkMode ? colorScheme.darkText : colorScheme.lightText;
  const cardSecondaryTextClass = isDarkMode ? colorScheme.darkSecondaryText : colorScheme.lightSecondaryText;
  const chipBgClass = isDarkMode ? colorScheme.darkChipBg : colorScheme.lightChipBg;
  const borderClass = isDarkMode ? colorScheme.darkBorder : colorScheme.lightBorder;

  const isVibrantBlue = note.color === 'blue';
  const isYellow = note.color === 'yellow';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -2, transition: { duration: 0.12 } }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className={`group relative rounded-2xl p-4 sm:p-5 cursor-pointer border transition-all shadow-xs hover:shadow-md select-none overflow-hidden ${cardBgClass} ${cardTextClass} ${borderClass} ${
        viewMode === 'list' ? 'w-full mb-2.5' : 'h-full flex flex-col justify-between'
      }`}
    >
      {/* Decorative subtle top bar for yellow notes */}
      {isYellow && !isDarkMode && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-amber-400" />
      )}

      {/* Image Banner if note has images */}
      {note.images && note.images.length > 0 && (
        <div className="relative -mx-5 -mt-5 mb-3.5 overflow-hidden rounded-t-2xl h-36 bg-slate-900/10">
          <img
            src={note.images[0]}
            alt={note.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-103"
            referrerPolicy="no-referrer"
          />
        </div>
      )}

      {/* Sketch preview thumbnail */}
      {note.sketchData && !note.images.length && (
        <div className="relative -mx-5 -mt-5 mb-3.5 overflow-hidden rounded-t-2xl h-28 bg-white/40 dark:bg-black/20 border-b border-black/5 flex items-center justify-center p-2">
          <img
            src={note.sketchData}
            alt="Handwritten sketch"
            className="max-h-full object-contain rounded-lg"
          />
        </div>
      )}

      <div>
        {/* Top bar: Tag, Favorite, Lock & More */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            {note.tag && (
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition ${chipBgClass}`}>
                {note.tag}
              </span>
            )}
            {note.isLocked && (
              <span className="p-1 rounded-md bg-black/5 dark:bg-white/10 text-xs">
                <Lock className="w-3 h-3" />
              </span>
            )}
            {note.audio && (
              <span className="p-1 rounded-md bg-black/5 dark:bg-white/10 text-xs flex items-center gap-1">
                <Mic className="w-3 h-3" />
                <span className="text-[10px] font-mono">{note.audio.duration}</span>
              </span>
            )}
            {note.sketchData && !note.images.length && (
              <span className="p-1 rounded-md bg-black/5 dark:bg-white/10 text-xs">
                <PenTool className="w-3 h-3" />
              </span>
            )}
          </div>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={onToggleFavorite}
              className={`p-1.5 rounded-full transition ${
                note.isFavorite
                  ? 'text-rose-500 hover:bg-rose-500/10'
                  : `${cardSecondaryTextClass} hover:bg-black/5 dark:hover:bg-white/10`
              }`}
              title={note.isFavorite ? 'Remove favorite' : 'Add to favorite'}
            >
              <Heart className={`w-3.5 h-3.5 ${note.isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>

            <button
              type="button"
              onClick={onOptionsClick}
              className={`p-1.5 rounded-full transition ${cardSecondaryTextClass} hover:bg-black/5 dark:hover:bg-white/10`}
              title="Options"
            >
              <MoreVertical className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Note Title */}
        <h3 className="text-base font-bold tracking-tight line-clamp-2 mb-1.5 leading-snug">
          {note.title || 'Untitled Note'}
        </h3>

        {/* Note Locked Blur vs Content */}
        {note.isLocked ? (
          <div className="my-2.5 p-2.5 rounded-xl bg-black/5 dark:bg-white/5 flex items-center justify-center gap-2 text-xs font-semibold">
            <Lock className="w-3.5 h-3.5" />
            <span>Passcode protected note</span>
          </div>
        ) : (
          <>
            {/* Checklist Items if note has them */}
            {note.checklistItems && note.checklistItems.length > 0 ? (
              <div className="space-y-1.5 my-2">
                {note.checklistItems.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    onClick={(e) => {
                      if (onToggleChecklistItem) {
                        e.stopPropagation();
                        onToggleChecklistItem(item.id, e);
                      }
                    }}
                    className="flex items-center gap-2 text-xs sm:text-sm font-medium hover:opacity-80 transition cursor-pointer"
                  >
                    {item.completed ? (
                      <CheckCircle2 className={`w-4 h-4 flex-shrink-0 ${
                        isVibrantBlue ? 'text-white' : 'text-[#4E33FF] dark:text-[#8170ff]'
                      }`} />
                    ) : (
                      <Circle className={`w-4 h-4 flex-shrink-0 opacity-40`} />
                    )}
                    <span className={`line-clamp-1 ${item.completed ? 'line-through opacity-60' : ''}`}>
                      {item.text}
                    </span>
                  </div>
                ))}
                {note.checklistItems.length > 4 && (
                  <p className={`text-[10px] font-bold uppercase tracking-wider pt-0.5 ${cardSecondaryTextClass}`}>
                    +{note.checklistItems.length - 4} more tasks
                  </p>
                )}
              </div>
            ) : (
              /* Description Body */
              note.content && (
                <p className={`text-xs sm:text-sm leading-relaxed line-clamp-3 mb-2.5 ${cardSecondaryTextClass}`}>
                  {note.content}
                </p>
              )
            )}

            {/* Hashtags display */}
            {note.hashtags && note.hashtags.length > 0 && (
              <div className="flex flex-wrap gap-1 my-1.5">
                {note.hashtags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Card Footer: Date & Arrow / Quick Actions */}
      <div className={`mt-2.5 pt-2.5 border-t flex items-center justify-between text-[10px] font-bold uppercase tracking-wider ${
        isDarkMode ? 'border-white/10' : 'border-black/5'
      } ${cardSecondaryTextClass}`}>
        <span>{note.date}</span>

        <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition">
          {onDeleteQuick && (
            <button
              type="button"
              onClick={onDeleteQuick}
              className="p-1 rounded-md text-red-400 hover:text-red-500 hover:bg-red-500/10 transition opacity-0 group-hover:opacity-100"
              title="Quick Delete"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <div className="w-5 h-5 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-current">
            <ArrowUpRight className="w-3 h-3" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
