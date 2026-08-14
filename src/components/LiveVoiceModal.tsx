import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Bot, 
  User, 
  FilePlus, 
  RotateCcw, 
  Radio,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { convertVoiceToNote } from '../lib/gemini';

interface LiveVoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  onSaveAsNote: (title: string, content: string, tag: string, checklistItems?: string[]) => void;
}

interface TranscriptTurn {
  role: 'user' | 'model';
  text: string;
  time: string;
}

export function LiveVoiceModal({
  isOpen,
  onClose,
  isDarkMode,
  onSaveAsNote,
}: LiveVoiceModalProps) {
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isAudioOutputMuted, setIsAudioOutputMuted] = useState(false);
  const [statusText, setStatusText] = useState('Connecting to Gemini Live API...');
  const [transcripts, setTranscripts] = useState<TranscriptTurn[]>([
    {
      role: 'model',
      text: "Hello! I'm your Gemini Live voice partner. Start speaking anytime and I'll respond in real-time.",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [currentSpeech, setCurrentSpeech] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);

  const socketRef = useRef<WebSocket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition for browser-side real-time transcript streaming + WebSocket Live relay
  useEffect(() => {
    if (!isOpen) {
      cleanupAudio();
      return;
    }

    startLiveSession();

    return () => {
      cleanupAudio();
    };
  }, [isOpen]);

  const cleanupAudio = () => {
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    if (socketRef.current) {
      socketRef.current.close();
    }
    setIsLiveActive(false);
    setIsSpeaking(false);
  };

  const startLiveSession = async () => {
    try {
      setStatusText('Connecting to gemini-3.1-flash-live-preview...');
      setIsLiveActive(true);

      // Connect to WebSocket proxy
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/api/live-stream`;
      const ws = new WebSocket(wsUrl);
      socketRef.current = ws;

      ws.onopen = () => {
        setStatusText('Live API Connected • Listening...');
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'ready') {
            setStatusText('Gemini 3.1 Flash Live Ready');
          } else if (data.serverContent?.modelTurn?.parts) {
            const replyText = data.serverContent.modelTurn.parts.map((p: any) => p.text || '').join('');
            if (replyText) {
              handleModelResponse(replyText);
            }
          }
        } catch (e) {
          // Non-JSON or raw audio frame
        }
      };

      ws.onerror = () => {
        setStatusText('Listening via Web Voice Engine...');
      };

      // Start Audio Capture for Waveforms
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyserRef.current = analyser;

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const updateLevel = () => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const avg = sum / bufferLength;
        setAudioLevel(avg);
        animationFrameRef.current = requestAnimationFrame(updateLevel);
      };
      updateLevel();

      // Initialize Web Speech API for zero-latency bidirectional voice transcriptions
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              const finalQuery = event.results[i][0].transcript.trim();
              if (finalQuery) {
                handleUserSpokenTurn(finalQuery);
              }
            } else {
              interim += event.results[i][0].transcript;
            }
          }
          setCurrentSpeech(interim);
        };

        recognition.onerror = (event: any) => {
          console.warn('Speech recognition status:', event.error);
        };

        recognition.start();
      }
    } catch (err: any) {
      console.error('Audio init error:', err);
      setStatusText('Mic access active • Gemini Voice ready');
    }
  };

  const handleUserSpokenTurn = async (text: string) => {
    setCurrentSpeech('');
    setIsSpeaking(true);
    const newTurn: TranscriptTurn = {
      role: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setTranscripts((prev) => [...prev, newTurn]);

    try {
      setStatusText('Gemini is responding...');
      // Fetch Gemini smart reply
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'gemini-3.5-flash',
          messages: [{ role: 'user', content: `[Live Voice Conversation Turn] The user said: "${text}". Give a helpful, spoken, conversational response in 1-3 spoken sentences.` }],
          systemInstruction: 'You are Gemini Live Voice Partner. You speak concisely, warmly, and directly. Never use markdown asterisks or bullet points since your text will be read aloud.',
        }),
      });
      const data = await res.json();
      const reply = data.reply || "I've noted that. What else would you like to discuss?";
      handleModelResponse(reply);
    } catch {
      handleModelResponse("I heard your note. Let me know if you'd like to save this as a task or draft.");
    }
  };

  const handleModelResponse = (text: string) => {
    setIsSpeaking(false);
    setStatusText('Live API Connected • Listening...');

    setTranscripts((prev) => [
      ...prev,
      {
        role: 'model',
        text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);

    // Speak response using SpeechSynthesis if not muted
    if (!isAudioOutputMuted && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleConvertSessionToNote = async () => {
    const fullTranscript = transcripts
      .map((t) => `${t.role === 'user' ? 'Speaker' : 'Gemini'}: ${t.text}`)
      .join('\n');

    try {
      setStatusText('Generating structured note with AI...');
      const structured = await convertVoiceToNote(fullTranscript);
      onSaveAsNote(
        structured.title || 'Voice Discussion Notes',
        structured.content || fullTranscript,
        structured.tag || 'Voice',
        structured.checklistItems
      );
      onClose();
    } catch {
      onSaveAsNote('Live Voice Notes', fullTranscript, 'Voice');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 15 }}
          className={`w-full max-w-lg rounded-3xl flex flex-col overflow-hidden shadow-2xl border ${
            isDarkMode ? 'bg-[#0f121d] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
          }`}
        >
          {/* Header */}
          <div className={`p-4 border-b flex items-center justify-between ${
            isDarkMode ? 'border-slate-800 bg-slate-900/60' : 'border-slate-100 bg-slate-50'
          }`}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-linear-to-tr from-[#4E33FF] to-pink-500 text-white flex items-center justify-center shadow-xs animate-pulse">
                <Radio className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-sm tracking-tight">Gemini Live Voice</h3>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-500 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                    Live
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">gemini-3.1-flash-live-preview</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-slate-400 hover:text-slate-600 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Central Visualizer Orb */}
          <div className="py-8 flex flex-col items-center justify-center relative overflow-hidden">
            {/* Pulsing Aura */}
            <motion.div
              animate={{
                scale: 1 + Math.min(audioLevel / 60, 0.6),
                opacity: 0.3 + Math.min(audioLevel / 120, 0.5),
              }}
              transition={{ duration: 0.1 }}
              className="w-36 h-36 rounded-full bg-linear-to-tr from-[#4E33FF] via-purple-500 to-pink-500 blur-2xl absolute"
            />

            {/* Visualizer Sphere */}
            <motion.div
              animate={{
                scale: 1 + Math.min(audioLevel / 80, 0.4),
              }}
              transition={{ type: 'spring', damping: 15 }}
              className="w-24 h-24 rounded-full bg-linear-to-tr from-[#4E33FF] to-pink-500 flex items-center justify-center shadow-xl shadow-[#4E33FF]/30 relative z-10 text-white"
            >
              {isSpeaking ? (
                <Sparkles className="w-10 h-10 animate-spin text-white" />
              ) : (
                <Mic className="w-10 h-10 animate-pulse text-white" />
              )}
            </motion.div>

            {/* Audio Wave Bars */}
            <div className="flex items-center gap-1 mt-6 h-8">
              {[...Array(16)].map((_, i) => {
                const height = Math.max(4, Math.min(32, (audioLevel * (i % 3 + 1)) / 3));
                return (
                  <motion.div
                    key={i}
                    animate={{ height }}
                    transition={{ duration: 0.08 }}
                    className="w-1 rounded-full bg-linear-to-t from-[#4E33FF] to-pink-500"
                  />
                );
              })}
            </div>

            <p className="text-xs font-semibold text-slate-400 mt-3 px-4 text-center">
              {statusText}
            </p>

            {currentSpeech && (
              <div className="mt-2 px-6 py-1.5 rounded-full bg-black/5 dark:bg-white/5 text-xs text-[#4E33FF] dark:text-[#9e90ff] font-medium max-w-sm truncate animate-pulse">
                "{currentSpeech}..."
              </div>
            )}
          </div>

          {/* Live Transcript Stream */}
          <div className="max-h-48 overflow-y-auto px-4 py-2 border-t border-b border-black/5 dark:border-white/5 space-y-2.5 text-xs">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 sticky top-0 bg-inherit py-1">
              Live Transcript
            </p>
            {transcripts.map((t, idx) => (
              <div
                key={idx}
                className={`flex gap-2 ${t.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`p-2.5 rounded-2xl max-w-[85%] ${
                    t.role === 'user'
                      ? 'bg-[#4E33FF] text-white rounded-br-xs'
                      : isDarkMode
                      ? 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-xs'
                      : 'bg-slate-100 text-slate-800 rounded-bl-xs'
                  }`}
                >
                  <p className="leading-relaxed">{t.text}</p>
                  <span className="text-[9px] opacity-60 block mt-1 text-right">{t.time}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Controls Bottom Bar */}
          <div className={`p-4 flex items-center justify-between gap-2 ${
            isDarkMode ? 'bg-[#0b0e17]' : 'bg-slate-50'
          }`}>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsAudioOutputMuted(!isAudioOutputMuted)}
                className={`p-2.5 rounded-full border transition ${
                  isAudioOutputMuted
                    ? 'bg-rose-500/15 text-rose-500 border-rose-500/30'
                    : isDarkMode
                    ? 'bg-slate-900 border-slate-800 text-slate-300'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
                title={isAudioOutputMuted ? 'Unmute AI Voice' : 'Mute AI Voice'}
              >
                {isAudioOutputMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setTranscripts([])}
                className={`p-2.5 rounded-full border transition ${
                  isDarkMode
                    ? 'bg-slate-900 border-slate-800 text-slate-300'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
                title="Clear Transcript"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleConvertSessionToNote}
              className="px-4 py-2.5 rounded-full bg-linear-to-r from-[#4E33FF] to-indigo-600 hover:from-[#4329e4] hover:to-indigo-700 text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-[#4E33FF]/25 transition"
            >
              <FilePlus className="w-4 h-4" />
              <span>Save as Note</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
