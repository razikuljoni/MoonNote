import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  CheckCheck, 
  FileText, 
  ListTodo, 
  Languages, 
  Smile, 
  Maximize2, 
  Minimize2, 
  Globe, 
  MapPin, 
  Tag, 
  Heading, 
  Loader2, 
  ChevronDown, 
  ExternalLink,
  Check
} from 'lucide-react';
import { 
  transformNoteContent, 
  searchGroundedResearch, 
  mapsGroundedPlaces, 
  TransformOptions, 
  GroundedSource, 
  GroundedPlace 
} from '../lib/gemini';
import { Note } from '../types';

interface AIToolsBarProps {
  note: Note;
  content: string;
  title: string;
  isDarkMode: boolean;
  onApplyContent: (newContent: string) => void;
  onApplyTitle: (newTitle: string) => void;
  onApplyTags: (tags: string[]) => void;
  onAddChecklistItems: (items: string[]) => void;
}

export function AIToolsBar({
  note,
  content,
  title,
  isDarkMode,
  onApplyContent,
  onApplyTitle,
  onApplyTags,
  onAddChecklistItems,
}: AIToolsBarProps) {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [researchResults, setResearchResults] = useState<{ text: string; sources?: GroundedSource[]; places?: GroundedPlace[] } | null>(null);
  const [customSearchQuery, setCustomSearchQuery] = useState('');
  const [customMapsQuery, setCustomMapsQuery] = useState('');

  const handleTransform = async (action: TransformOptions['action'], tone?: TransformOptions['tone'], targetLanguage?: string) => {
    if (!content.trim() && action !== 'auto_title') return;

    setIsLoading(true);
    setLoadingAction(action);
    setActiveMenu(null);

    try {
      if (action === 'extract_tasks') {
        const res = await transformNoteContent({
          text: content,
          action: 'extract_tasks',
        });
        // Split bullet points into items
        const rawLines = res.result
          .split('\n')
          .map((l) => l.replace(/^[-*•\d.]+\s*/, '').trim())
          .filter((l) => l.length > 0);

        if (rawLines.length > 0) {
          onAddChecklistItems(rawLines);
        }
      } else if (action === 'generate_tags') {
        const res = await transformNoteContent({
          text: content,
          action: 'generate_tags',
          noteTitle: title,
        });
        try {
          const parsed = JSON.parse(res.result);
          if (Array.isArray(parsed)) {
            onApplyTags(parsed);
          }
        } catch {
          const tags = res.result.match(/#\w+/g) || ['#Idea', '#Note'];
          onApplyTags(tags);
        }
      } else if (action === 'auto_title') {
        const res = await transformNoteContent({
          text: content || title,
          action: 'auto_title',
        });
        onApplyTitle(res.result.trim());
      } else {
        const res = await transformNoteContent({
          text: content,
          action,
          tone,
          targetLanguage,
          noteTitle: title,
        });
        onApplyContent(res.result);
      }
    } catch (err: any) {
      console.error('AI Transform failed:', err);
    } finally {
      setIsLoading(false);
      setLoadingAction(null);
    }
  };

  const handleSearchGrounding = async () => {
    const query = customSearchQuery.trim() || title || content.slice(0, 100);
    if (!query) return;

    setIsLoading(true);
    setLoadingAction('search');
    try {
      const res = await searchGroundedResearch(query, { title, content });
      setResearchResults({ text: res.result, sources: res.sources });
    } catch (err: any) {
      console.error('Search grounding failed:', err);
    } finally {
      setIsLoading(false);
      setLoadingAction(null);
    }
  };

  const handleMapsGrounding = async () => {
    const query = customMapsQuery.trim() || title || 'Nearby spots';
    if (!query) return;

    setIsLoading(true);
    setLoadingAction('maps');
    try {
      const res = await mapsGroundedPlaces(query, undefined, { title, content });
      setResearchResults({ text: res.result, places: res.places });
    } catch (err: any) {
      console.error('Maps grounding failed:', err);
    } finally {
      setIsLoading(false);
      setLoadingAction(null);
    }
  };

  return (
    <div className="space-y-3">
      {/* AI Quick Actions Capsule Ribbon */}
      <div className={`p-2 rounded-2xl border flex items-center gap-1.5 overflow-x-auto scrollbar-none text-xs ${
        isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-slate-50 border-slate-200/80 shadow-xs'
      }`}>
        <div className="flex items-center gap-1 text-[#4E33FF] font-bold px-2 flex-shrink-0">
          <Sparkles className="w-3.5 h-3.5" />
          <span className="text-[11px] uppercase tracking-wider">Gemini AI</span>
        </div>

        <div className="w-px h-4 bg-black/10 dark:bg-white/10 flex-shrink-0" />

        {/* Polish & Fix */}
        <button
          type="button"
          onClick={() => handleTransform('fix_grammar')}
          disabled={isLoading || !content.trim()}
          className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-1 border border-black/5 dark:border-white/5 transition flex-shrink-0 disabled:opacity-50"
          title="Fix spelling, grammar, and improve clarity"
        >
          {loadingAction === 'fix_grammar' ? <Loader2 className="w-3 h-3 animate-spin text-[#4E33FF]" /> : <CheckCheck className="w-3 h-3 text-emerald-500" />}
          <span>Polish</span>
        </button>

        {/* Summarize */}
        <button
          type="button"
          onClick={() => handleTransform('summarize')}
          disabled={isLoading || !content.trim()}
          className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-1 border border-black/5 dark:border-white/5 transition flex-shrink-0 disabled:opacity-50"
          title="Summarize into key takeaways"
        >
          {loadingAction === 'summarize' ? <Loader2 className="w-3 h-3 animate-spin text-[#4E33FF]" /> : <FileText className="w-3 h-3 text-blue-500" />}
          <span>Summarize</span>
        </button>

        {/* Extract Tasks */}
        <button
          type="button"
          onClick={() => handleTransform('extract_tasks')}
          disabled={isLoading || !content.trim()}
          className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-1 border border-black/5 dark:border-white/5 transition flex-shrink-0 disabled:opacity-50"
          title="Extract to-do items as checklist"
        >
          {loadingAction === 'extract_tasks' ? <Loader2 className="w-3 h-3 animate-spin text-[#4E33FF]" /> : <ListTodo className="w-3 h-3 text-indigo-500" />}
          <span>Extract Tasks</span>
        </button>

        {/* Tone Selector Dropdown Trigger */}
        <div className="relative flex-shrink-0">
          <button
            type="button"
            onClick={() => setActiveMenu(activeMenu === 'tone' ? null : 'tone')}
            disabled={isLoading || !content.trim()}
            className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-1 border border-black/5 dark:border-white/5 transition disabled:opacity-50"
          >
            <Smile className="w-3 h-3 text-amber-500" />
            <span>Tone</span>
            <ChevronDown className="w-2.5 h-2.5 opacity-60" />
          </button>

          {activeMenu === 'tone' && (
            <div className={`absolute top-full mt-1.5 left-0 z-30 w-36 py-1 rounded-xl shadow-xl border ${
              isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
            }`}>
              {(['professional', 'casual', 'creative', 'concise', 'academic'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleTransform('change_tone', t)}
                  className="w-full text-left px-3 py-1.5 hover:bg-black/5 dark:hover:bg-white/10 capitalize font-medium text-xs flex items-center justify-between"
                >
                  <span>{t}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Translate Dropdown Trigger */}
        <div className="relative flex-shrink-0">
          <button
            type="button"
            onClick={() => setActiveMenu(activeMenu === 'translate' ? null : 'translate')}
            disabled={isLoading || !content.trim()}
            className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-1 border border-black/5 dark:border-white/5 transition disabled:opacity-50"
          >
            <Languages className="w-3 h-3 text-purple-500" />
            <span>Translate</span>
            <ChevronDown className="w-2.5 h-2.5 opacity-60" />
          </button>

          {activeMenu === 'translate' && (
            <div className={`absolute top-full mt-1.5 left-0 z-30 w-36 py-1 rounded-xl shadow-xl border ${
              isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
            }`}>
              {['Spanish', 'French', 'German', 'Japanese', 'Chinese', 'Hindi', 'Arabic'].map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => handleTransform('translate', undefined, lang)}
                  className="w-full text-left px-3 py-1.5 hover:bg-black/5 dark:hover:bg-white/10 font-medium text-xs"
                >
                  {lang}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Google Search Grounding Trigger */}
        <button
          type="button"
          onClick={() => setActiveMenu(activeMenu === 'search' ? null : 'search')}
          className={`px-2.5 py-1 rounded-full font-semibold flex items-center gap-1 border transition flex-shrink-0 ${
            activeMenu === 'search'
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 border-black/5 dark:border-white/5'
          }`}
          title="Google Search Grounding: Live research & source citations"
        >
          <Globe className="w-3 h-3" />
          <span>Search Facts</span>
        </button>

        {/* Google Maps Grounding Trigger */}
        <button
          type="button"
          onClick={() => setActiveMenu(activeMenu === 'maps' ? null : 'maps')}
          className={`px-2.5 py-1 rounded-full font-semibold flex items-center gap-1 border transition flex-shrink-0 ${
            activeMenu === 'maps'
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 border-black/5 dark:border-white/5'
          }`}
          title="Google Maps Grounding: Location details & places"
        >
          <MapPin className="w-3 h-3" />
          <span>Maps Data</span>
        </button>

        {/* Auto Title */}
        <button
          type="button"
          onClick={() => handleTransform('auto_title')}
          disabled={isLoading || !content.trim()}
          className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-1 border border-black/5 dark:border-white/5 transition flex-shrink-0 disabled:opacity-50"
          title="Generate short descriptive title"
        >
          <Heading className="w-3 h-3 text-pink-500" />
          <span>Auto Title</span>
        </button>

        {/* Auto Tags */}
        <button
          type="button"
          onClick={() => handleTransform('generate_tags')}
          disabled={isLoading || !content.trim()}
          className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-1 border border-black/5 dark:border-white/5 transition flex-shrink-0 disabled:opacity-50"
          title="Suggest relevant category tags"
        >
          <Tag className="w-3 h-3 text-orange-500" />
          <span>Tags</span>
        </button>
      </div>

      {/* Expanded Search Grounding Panel */}
      {activeMenu === 'search' && (
        <div className={`p-3.5 rounded-2xl border space-y-2.5 ${
          isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-blue-50/50 border-blue-200/80'
        }`}>
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
              <Globe className="w-3.5 h-3.5" />
              <span>Google Search Grounding (gemini-3.5-flash)</span>
            </p>
            <button
              onClick={() => setActiveMenu(null)}
              className="text-xs text-slate-400 hover:text-slate-600"
            >
              Close
            </button>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={customSearchQuery}
              onChange={(e) => setCustomSearchQuery(e.target.value)}
              placeholder="Search facts, statistics, research citations..."
              className={`flex-1 px-3 py-2 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${
                isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-blue-200'
              }`}
            />
            <button
              type="button"
              onClick={handleSearchGrounding}
              disabled={isLoading}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1.5"
            >
              {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5" />}
              <span>Research</span>
            </button>
          </div>
        </div>
      )}

      {/* Expanded Maps Grounding Panel */}
      {activeMenu === 'maps' && (
        <div className={`p-3.5 rounded-2xl border space-y-2.5 ${
          isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-emerald-50/50 border-emerald-200/80'
        }`}>
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
              <MapPin className="w-3.5 h-3.5" />
              <span>Google Maps Grounding (gemini-3.5-flash)</span>
            </p>
            <button
              onClick={() => setActiveMenu(null)}
              className="text-xs text-slate-400 hover:text-slate-600"
            >
              Close
            </button>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={customMapsQuery}
              onChange={(e) => setCustomMapsQuery(e.target.value)}
              placeholder="Search places, restaurants, itinerary locations..."
              className={`flex-1 px-3 py-2 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-emerald-500/30 ${
                isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-emerald-200'
              }`}
            />
            <button
              type="button"
              onClick={handleMapsGrounding}
              disabled={isLoading}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1.5"
            >
              {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <MapPin className="w-3.5 h-3.5" />}
              <span>Find Places</span>
            </button>
          </div>
        </div>
      )}

      {/* Grounding / Research Results Card */}
      {researchResults && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-3.5 rounded-2xl border space-y-2.5 text-xs ${
            isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-800 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between border-b pb-2 border-black/5 dark:border-white/5">
            <span className="font-extrabold text-[11px] uppercase tracking-wider text-[#4E33FF]">
              Grounded Intelligence Findings
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onApplyContent(content ? `${content}\n\n---\n${researchResults.text}` : researchResults.text)}
                className="px-2.5 py-1 rounded-lg bg-[#4E33FF] hover:bg-[#4329e4] text-white text-[11px] font-bold transition flex items-center gap-1"
              >
                <Check className="w-3 h-3" />
                <span>Insert in Note</span>
              </button>
              <button
                type="button"
                onClick={() => setResearchResults(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                Dismiss
              </button>
            </div>
          </div>

          <p className="leading-relaxed whitespace-pre-wrap">{researchResults.text}</p>

          {/* Sources List */}
          {researchResults.sources && researchResults.sources.length > 0 && (
            <div className="pt-2 border-t border-black/5 dark:border-white/5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Verified Web Sources:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {researchResults.sources.map((s, idx) => (
                  <a
                    key={idx}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded-md bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 text-[10px] font-semibold flex items-center gap-1 transition"
                  >
                    <span>{s.title}</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Places List */}
          {researchResults.places && researchResults.places.length > 0 && (
            <div className="pt-2 border-t border-black/5 dark:border-white/5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Google Maps Locations:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {researchResults.places.map((p, idx) => (
                  <a
                    key={idx}
                    href={p.uri || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.title)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-0.5 rounded-md bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-semibold flex items-center gap-1 transition"
                  >
                    <span>{p.title}</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
