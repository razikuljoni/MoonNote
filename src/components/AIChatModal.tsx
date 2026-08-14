import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Send, 
  Sparkles, 
  Bot, 
  User, 
  Plus, 
  Copy, 
  Check, 
  Globe, 
  MapPin, 
  Loader2, 
  Zap, 
  Cpu, 
  Layers, 
  ArrowDownCircle,
  ExternalLink
} from 'lucide-react';
import { sendAIChat, searchGroundedResearch, mapsGroundedPlaces, ChatMessage } from '../lib/gemini';
import { Note } from '../types';

interface AIChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  activeNote?: Note | null;
  onInsertToNote?: (text: string) => void;
  onCreateNewNote?: (title: string, content: string, tag: string) => void;
}

type ChatPersona = 'assistant' | 'creative' | 'executive' | 'researcher';

const PERSONAS: Record<ChatPersona, { label: string; icon: string; system: string; description: string }> = {
  assistant: {
    label: 'Note Assistant',
    icon: '✨',
    description: 'Helpful, organized, and focused on your productivity',
    system: 'You are Moonnote AI, a sharp, organized personal assistant. You provide clean, practical, and highly organized answers for notes, planning, and task management.'
  },
  creative: {
    label: 'Creative Muse',
    icon: '🎨',
    description: 'Brainstorming, creative writing, and out-of-the-box thinking',
    system: 'You are an inspiring creative thinking partner. You spark fresh angles, generate imaginative story concepts, creative copy, and novel brainstorming ideas.'
  },
  executive: {
    label: 'Executive Summarizer',
    icon: '📊',
    description: 'Crisp, high-impact bullet points and structured summaries',
    system: 'You are an executive chief-of-staff. You communicate with absolute brevity, bulleted clarity, structured metrics, and actionable decisions.'
  },
  researcher: {
    label: 'Fact & Research Analyst',
    icon: '🔍',
    description: 'In-depth analysis, logical structuring, and detailed facts',
    system: 'You are an objective research analyst. You provide thorough, structured, and factual explanations with balanced depth.'
  }
};

const SUGGESTED_PROMPTS = [
  'Summarize the key points of my current note',
  'Extract action items and next steps from this note',
  'Brainstorm 5 creative ideas to expand on this topic',
  'Turn my draft into a clean, professional email outline',
];

export function AIChatModal({
  isOpen,
  onClose,
  isDarkMode,
  activeNote,
  onInsertToNote,
  onCreateNewNote
}: AIChatModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      content: activeNote 
        ? `Hello! I'm your Moonnote AI companion. I have context on your active note: **"${activeNote.title || 'Untitled'}"**. What would you like to explore, draft, or analyze?`
        : `Hello! I'm Moonnote AI. How can I help you brainstorm, organize, or write today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState<ChatPersona>('assistant');
  const [selectedModel, setSelectedModel] = useState<'gemini-3.5-flash' | 'gemini-3.1-pro-preview' | 'gemini-3.1-flash-lite'>('gemini-3.5-flash');
  const [groundingMode, setGroundingMode] = useState<'none' | 'search' | 'maps'>('none');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || isLoading) return;

    setInput('');
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      if (groundingMode === 'search') {
        const searchResult = await searchGroundedResearch(query, activeNote);
        setMessages([
          ...newMessages,
          {
            id: (Date.now() + 1).toString(),
            role: 'model',
            content: searchResult.result,
            sources: searchResult.sources,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      } else if (groundingMode === 'maps') {
        const mapsResult = await mapsGroundedPlaces(query, undefined, activeNote);
        setMessages([
          ...newMessages,
          {
            id: (Date.now() + 1).toString(),
            role: 'model',
            content: mapsResult.result,
            places: mapsResult.places,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      } else {
        // Multi-turn chat
        const history = newMessages
          .filter(m => m.id !== 'welcome')
          .map(m => ({ role: m.role, content: m.content }));

        const response = await sendAIChat(
          history,
          PERSONAS[selectedPersona].system,
          selectedModel,
          activeNote
        );

        setMessages([
          ...newMessages,
          {
            id: (Date.now() + 1).toString(),
            role: 'model',
            content: response.reply,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } catch (err: any) {
      setMessages([
        ...newMessages,
        {
          id: (Date.now() + 1).toString(),
          role: 'model',
          content: `⚠️ Error: ${err.message || 'Unable to reach Gemini API. Make sure GEMINI_API_KEY is configured.'}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className={`w-full max-w-2xl h-[90vh] max-h-[720px] rounded-3xl flex flex-col overflow-hidden shadow-2xl border ${
            isDarkMode ? 'bg-[#131722] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
          }`}
        >
          {/* Top Header */}
          <div className={`p-4 border-b flex items-center justify-between ${
            isDarkMode ? 'border-slate-800 bg-slate-900/60' : 'border-slate-100 bg-slate-50/70'
          }`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-linear-to-tr from-[#4E33FF] to-indigo-500 text-white flex items-center justify-center shadow-md shadow-[#4E33FF]/25">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-base tracking-tight">Gemini Note Copilot</h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#4E33FF]/15 text-[#4E33FF] dark:text-[#8b79ff]">
                    {selectedModel === 'gemini-3.1-pro-preview' ? 'Pro 3.1' : selectedModel === 'gemini-3.1-flash-lite' ? 'Lite 3.1' : 'Flash 3.5'}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {activeNote ? `Active context: "${activeNote.title || 'Untitled'}"` : 'General workspace assistance'}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Model & Grounding Controls Bar */}
          <div className={`px-4 py-2 border-b flex items-center justify-between text-xs gap-2 flex-wrap ${
            isDarkMode ? 'border-slate-800 bg-[#0e111a]' : 'border-slate-100 bg-slate-50/40'
          }`}>
            {/* Persona Selector */}
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none py-0.5">
              {(Object.keys(PERSONAS) as ChatPersona[]).map((key) => {
                const isSelected = selectedPersona === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedPersona(key)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition flex items-center gap-1 ${
                      isSelected
                        ? 'bg-[#4E33FF] text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <span>{PERSONAS[key].icon}</span>
                    <span>{PERSONAS[key].label}</span>
                  </button>
                );
              })}
            </div>

            {/* Model & Grounding Toggles */}
            <div className="flex items-center gap-1.5 ml-auto">
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value as any)}
                className={`text-[11px] font-semibold rounded-lg px-2 py-1 border focus:outline-none cursor-pointer ${
                  isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-700'
                }`}
                title="Select Gemini Model"
              >
                <option value="gemini-3.5-flash">Gemini 3.5 Flash (General)</option>
                <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Complex)</option>
                <option value="gemini-3.1-flash-lite">Gemini 3.1 Lite (Fast)</option>
              </select>

              {/* Grounding Tool Toggles */}
              <div className="flex items-center border rounded-lg p-0.5 dark:border-slate-800 bg-white/50 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setGroundingMode(groundingMode === 'search' ? 'none' : 'search')}
                  className={`p-1 rounded-md transition ${
                    groundingMode === 'search'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                  }`}
                  title="Google Search Grounding (Live Facts & Sources)"
                >
                  <Globe className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setGroundingMode(groundingMode === 'maps' ? 'none' : 'maps')}
                  className={`p-1 rounded-md transition ${
                    groundingMode === 'maps'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                  }`}
                  title="Google Maps Grounding (Places & Locations)"
                >
                  <MapPin className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, index) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id || index}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-8 h-8 rounded-xl bg-linear-to-tr from-[#4E33FF] to-indigo-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5 text-xs shadow-xs">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div className={`max-w-[85%] rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed ${
                    isUser
                      ? 'bg-[#4E33FF] text-white rounded-br-xs shadow-xs'
                      : isDarkMode
                      ? 'bg-slate-900 border border-slate-800 text-slate-100 rounded-bl-xs'
                      : 'bg-slate-50 border border-slate-200/80 text-slate-800 rounded-bl-xs'
                  }`}>
                    {/* Message Text */}
                    <div className="whitespace-pre-wrap font-normal">{msg.content}</div>

                    {/* Sources & Citations if Search Grounded */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-black/10 dark:border-white/10">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
                          <Globe className="w-3 h-3 text-blue-500" /> Grounded Search Sources
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.sources.map((s, sIdx) => (
                            <a
                              key={sIdx}
                              href={s.url}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2 py-0.5 rounded-md bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 text-[11px] font-medium flex items-center gap-1 transition"
                            >
                              <span>{s.title}</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Places list if Maps Grounded */}
                    {msg.places && msg.places.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-black/10 dark:border-white/10">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-emerald-500" /> Google Maps Locations
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.places.map((p, pIdx) => (
                            <a
                              key={pIdx}
                              href={p.uri || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.title)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2 py-0.5 rounded-md bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[11px] font-medium flex items-center gap-1 transition"
                            >
                              <span>{p.title}</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action buttons on AI messages */}
                    {!isUser && (
                      <div className="mt-2.5 pt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-[10px] text-slate-400">
                        <span>{msg.timestamp}</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.content, index)}
                            className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                            title="Copy reply"
                          >
                            {copiedIndex === index ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                          </button>

                          {activeNote && onInsertToNote && (
                            <button
                              type="button"
                              onClick={() => onInsertToNote(msg.content)}
                              className="px-2 py-0.5 rounded-md hover:bg-[#4E33FF]/10 text-[#4E33FF] dark:text-[#8b79ff] font-semibold transition"
                              title="Append into active note"
                            >
                              Insert in Note
                            </button>
                          )}

                          {onCreateNewNote && (
                            <button
                              type="button"
                              onClick={() => onCreateNewNote("AI Note", msg.content, "AI")}
                              className="px-2 py-0.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 font-semibold transition"
                              title="Save reply as new note"
                            >
                              Save as Note
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {isUser && (
                    <div className="w-8 h-8 rounded-xl bg-slate-700 text-white flex items-center justify-center flex-shrink-0 mt-0.5 text-xs shadow-xs">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-linear-to-tr from-[#4E33FF] to-indigo-600 text-white flex items-center justify-center text-xs animate-pulse">
                  <Bot className="w-4 h-4" />
                </div>
                <div className={`p-3 rounded-2xl text-xs flex items-center gap-2 ${
                  isDarkMode ? 'bg-slate-900 border border-slate-800' : 'bg-slate-100'
                }`}>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#4E33FF]" />
                  <span className="text-slate-400">
                    {groundingMode === 'search' ? 'Searching Google & analyzing...' : groundingMode === 'maps' ? 'Consulting Google Maps...' : 'Thinking with Gemini...'}
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggested Prompts */}
          {messages.length <= 2 && (
            <div className="px-4 pb-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Suggested Prompts</p>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_PROMPTS.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSend(p)}
                    className={`text-left px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${
                      isDarkMode
                        ? 'bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-800'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Box Bar */}
          <div className={`p-3.5 border-t ${
            isDarkMode ? 'border-slate-800 bg-[#0e111a]' : 'border-slate-100 bg-white'
          }`}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="relative flex items-center"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={groundingMode === 'search' ? 'Ask anything with Google Search facts...' : groundingMode === 'maps' ? 'Search places with Google Maps data...' : 'Ask Gemini anything about your notes or ideas...'}
                disabled={isLoading}
                className={`w-full pl-4 pr-12 py-3 rounded-full text-xs sm:text-sm font-medium border transition focus:outline-none focus:ring-2 focus:ring-[#4E33FF]/30 focus:border-[#4E33FF] ${
                  isDarkMode
                    ? 'bg-slate-900 border-slate-800 text-white placeholder-slate-500'
                    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                }`}
              />

              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className={`absolute right-2 p-2 rounded-full transition flex items-center justify-center ${
                  input.trim() && !isLoading
                    ? 'bg-[#4E33FF] text-white hover:bg-[#4329e4] shadow-xs'
                    : 'text-slate-400 cursor-not-allowed opacity-50'
                }`}
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
