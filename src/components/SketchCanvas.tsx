import React, { useState, useRef, useEffect } from 'react';
import { Palette, Eraser, RotateCcw, Check, X, PenTool } from 'lucide-react';

interface SketchCanvasProps {
  initialData?: string;
  onSave: (dataUrl: string) => void;
  onCancel: () => void;
  isDarkMode: boolean;
}

export function SketchCanvas({ initialData, onSave, onCancel, isDarkMode }: SketchCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#4E33FF');
  const [brushSize, setBrushSize] = useState(3);
  const [isEraser, setIsEraser] = useState(false);

  const colors = [
    '#4E33FF', // Primary Blue
    '#111827', // Black
    '#EF4444', // Red
    '#F59E0B', // Amber
    '#10B981', // Emerald
    '#8B5CF6', // Purple
    '#EC4899', // Pink
    '#FFFFFF', // White
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio || 400;
    canvas.height = rect.height * window.devicePixelRatio || 300;
    ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);

    // Default background
    ctx.fillStyle = isDarkMode ? '#1E2230' : '#FFFFFF';
    ctx.fillRect(0, 0, rect.width, rect.height);

    if (initialData) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, rect.width, rect.height);
      };
      img.src = initialData;
    }
  }, [isDarkMode, initialData]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.lineWidth = isEraser ? brushSize * 4 : brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isEraser ? (isDarkMode ? '#1E2230' : '#FFFFFF') : color;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.fillStyle = isDarkMode ? '#1E2230' : '#FFFFFF';
    ctx.fillRect(0, 0, rect.width, rect.height);
  };

  const handleSave = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    onSave(dataUrl);
  };

  return (
    <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-[#181B26] border-slate-800' : 'bg-white border-slate-200'} shadow-lg space-y-3`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <PenTool className="w-5 h-5 text-[#4E33FF]" />
          <span className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Sketch & Draw</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearCanvas}
            className={`p-1.5 rounded-lg text-xs flex items-center gap-1 transition ${isDarkMode ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-100'}`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-3 py-1.5 bg-[#4E33FF] hover:bg-[#4329e4] text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm transition"
          >
            <Check className="w-3.5 h-3.5" />
            Attach Sketch
          </button>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="relative border rounded-xl overflow-hidden bg-dot-grid" style={{ height: '220px' }}>
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="w-full h-full cursor-crosshair touch-none"
        />
      </div>

      {/* Toolbar Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        {/* Colors */}
        <div className="flex items-center gap-1.5">
          {colors.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setColor(c);
                setIsEraser(false);
              }}
              style={{ backgroundColor: c }}
              className={`w-6 h-6 rounded-full border border-black/10 transition-transform ${
                !isEraser && color === c ? 'scale-125 ring-2 ring-[#4E33FF] ring-offset-2 ring-offset-slate-900' : 'hover:scale-110'
              }`}
            />
          ))}
        </div>

        {/* Brush & Eraser */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsEraser(!isEraser)}
            className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition ${
              isEraser 
                ? 'bg-amber-500/20 text-amber-500 border-amber-500' 
                : isDarkMode ? 'border-slate-700 text-slate-400' : 'border-slate-200 text-slate-600'
            }`}
          >
            <Eraser className="w-3.5 h-3.5" />
            Eraser
          </button>

          <div className="flex items-center gap-1 text-xs">
            <span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>Size:</span>
            {[2, 4, 8].map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setBrushSize(size)}
                className={`w-6 h-6 rounded-md font-bold text-[11px] flex items-center justify-center transition ${
                  brushSize === size
                    ? 'bg-[#4E33FF] text-white'
                    : isDarkMode ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
