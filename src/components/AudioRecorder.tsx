import { useState, useEffect, useRef } from 'react';
import { Mic, Square, Play, Pause, Trash2, Check, Radio } from 'lucide-react';
import { AudioAttachment } from '../types';

interface AudioRecorderProps {
  initialAudio?: AudioAttachment;
  onSave: (audio: AudioAttachment) => void;
  onDelete?: () => void;
  isDarkMode: boolean;
}

export function AudioRecorder({ initialAudio, onSave, onDelete, isDarkMode }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [seconds, setSeconds] = useState(initialAudio?.seconds || 0);
  const [recordedAudio, setRecordedAudio] = useState<AudioAttachment | undefined>(initialAudio);
  
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isRecording) {
      timerRef.current = window.setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startRecording = () => {
    setIsRecording(true);
    setSeconds(0);
    setRecordedAudio(undefined);
  };

  const stopRecording = () => {
    setIsRecording(false);
    const newAudio: AudioAttachment = {
      duration: formatTime(seconds || 1),
      seconds: seconds || 1,
      recordedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setRecordedAudio(newAudio);
    onSave(newAudio);
  };

  const togglePlayback = () => {
    setIsPlaying(!isPlaying);
    if (!isPlaying) {
      setTimeout(() => {
        setIsPlaying(false);
      }, (recordedAudio?.seconds || 3) * 1000);
    }
  };

  const handleDelete = () => {
    setRecordedAudio(undefined);
    setSeconds(0);
    setIsPlaying(false);
    if (onDelete) onDelete();
  };

  return (
    <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-[#181B26] border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#4E33FF]/15 flex items-center justify-center text-[#4E33FF]">
            <Radio className="w-4 h-4" />
          </div>
          <div>
            <h4 className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
              Voice Memo
            </h4>
            <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              {isRecording ? 'Recording audio...' : recordedAudio ? `Recorded • ${recordedAudio.duration}` : 'Record voice thoughts'}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {!isRecording && !recordedAudio && (
            <button
              type="button"
              onClick={startRecording}
              className="px-3.5 py-1.5 bg-[#4E33FF] hover:bg-[#4329e4] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-500/20 transition"
            >
              <Mic className="w-3.5 h-3.5" />
              Record
            </button>
          )}

          {isRecording && (
            <div className="flex items-center gap-3">
              <span className="text-red-500 font-mono text-xs font-bold animate-pulse">
                ● {formatTime(seconds)}
              </span>
              <button
                type="button"
                onClick={stopRecording}
                className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                Done
              </button>
            </div>
          )}

          {recordedAudio && !isRecording && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlayback}
                className="w-8 h-8 rounded-full bg-[#4E33FF] text-white flex items-center justify-center shadow-md transition hover:scale-105"
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="w-8 h-8 rounded-full text-red-500 hover:bg-red-500/10 flex items-center justify-center transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Waveform Visualization */}
      {(isRecording || recordedAudio) && (
        <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1 h-8 justify-center">
          {[40, 70, 30, 90, 60, 100, 45, 80, 55, 95, 35, 75, 50, 85, 30, 65, 90, 40].map((h, i) => (
            <div
              key={i}
              className={`w-1 rounded-full transition-all duration-200 ${
                isRecording
                  ? 'bg-red-500 animate-pulse'
                  : isPlaying
                  ? 'bg-[#4E33FF]'
                  : isDarkMode ? 'bg-slate-700' : 'bg-slate-300'
              }`}
              style={{
                height: isRecording || isPlaying ? `${Math.max(15, (h * Math.sin((i + Date.now() / 200)) + 60) % 100)}%` : `${h}%`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
