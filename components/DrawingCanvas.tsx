
import React, { useRef, useState, useEffect } from 'react';

interface DrawingCanvasProps {
  onSave: (dataUrl: string) => void;
  initialData?: string;
}

type BrushType = 'pen' | 'marker' | 'airbrush' | 'calligraphy' | 'watercolor';

const STORAGE_KEY = 'tidy_notes_drawing_settings';

const DrawingCanvas: React.FC<DrawingCanvasProps> = ({ onSave, initialData }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Initialize state from localStorage or defaults
  const [color, setColor] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved).color || '#000000' : '#000000';
    } catch { return '#000000'; }
  });

  const [lineWidth, setLineWidth] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? Number(JSON.parse(saved).lineWidth) || 3 : 3;
    } catch { return 3; }
  });

  const [brushType, setBrushType] = useState<BrushType>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved).brushType as BrushType) || 'pen' : 'pen';
    } catch { return 'pen'; }
  });

  // Persist settings
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ color, lineWidth, brushType }));
  }, [color, lineWidth, brushType]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (initialData) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0);
      img.src = initialData;
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, [initialData]);

  const getPointerPos = (e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    if ('touches' in e) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY
      };
    } else {
      return {
        x: ((e as React.MouseEvent).clientX - rect.left) * scaleX,
        y: ((e as React.MouseEvent).clientY - rect.top) * scaleY
      };
    }
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const { x, y } = getPointerPos(e, canvas);

    ctx.beginPath();
    ctx.moveTo(x, y);
    
    // Configure context immediately for start of stroke
    configureContext(ctx);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.beginPath(); // Reset path to prevent connecting lines
      onSave(canvas.toDataURL());
    }
  };

  const configureContext = (ctx: CanvasRenderingContext2D) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    
    // Reset basic shadow props
    ctx.shadowBlur = 0;
    ctx.shadowColor = color;
    ctx.globalCompositeOperation = 'source-over';

    switch (brushType) {
      case 'pen':
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = 1;
        break;
      case 'marker':
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = 0.5; 
        break;
      case 'airbrush':
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowBlur = lineWidth * 1.5;
        ctx.globalAlpha = 0.5;
        break;
      case 'calligraphy':
        ctx.lineCap = 'butt'; // Flat edge for nib effect
        ctx.lineJoin = 'bevel'; // Bevel join for sharp turns
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0.5; // Slight smoothing for ink effect
        break;
      case 'watercolor':
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowBlur = lineWidth * 0.5; // Slight bleed
        ctx.globalAlpha = 0.3; // High transparency
        break;
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const { x, y } = getPointerPos(e, canvas);

    configureContext(ctx);

    ctx.lineTo(x, y);
    ctx.stroke();
    
    // Segment logic for drawing
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clear = () => {
    if (window.confirm('Are you sure you want to clear the canvas? This cannot be undone.')) {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        onSave('');
      }
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3 p-3 bg-gray-100 dark:bg-gray-800 rounded-2xl shadow-neu-pressed dark:shadow-neu-dark-pressed">
        
        {/* Color Picker */}
        <div className="relative group w-8 h-8 rounded-full overflow-hidden ring-2 ring-white dark:ring-gray-600 shadow-sm">
           <input 
             type="color" 
             value={color} 
             onChange={(e) => setColor(e.target.value)} 
             className="absolute -top-2 -left-2 w-12 h-12 p-0 border-0 cursor-pointer" 
             title="Color" 
           />
        </div>

        <div className="w-px h-8 bg-gray-300 dark:bg-gray-600 mx-1"></div>

        {/* Brush Selector */}
        <div className="flex gap-1 bg-white dark:bg-gray-700 p-1 rounded-xl shadow-inner overflow-x-auto scrollbar-hide">
           <button 
             onClick={() => setBrushType('pen')}
             className={`p-2 rounded-lg transition-all ${brushType === 'pen' ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
             title="Pen"
           >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
           </button>
           <button 
             onClick={() => setBrushType('marker')}
             className={`p-2 rounded-lg transition-all ${brushType === 'marker' ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
             title="Marker"
           >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                 <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
              </svg>
           </button>
           <button 
             onClick={() => setBrushType('calligraphy')}
             className={`p-2 rounded-lg transition-all ${brushType === 'calligraphy' ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
             title="Calligraphy Pen"
           >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                 <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
              </svg>
           </button>
           <button 
             onClick={() => setBrushType('watercolor')}
             className={`p-2 rounded-lg transition-all ${brushType === 'watercolor' ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
             title="Watercolor"
           >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                 <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
           </button>
           <button 
             onClick={() => setBrushType('airbrush')}
             className={`p-2 rounded-lg transition-all ${brushType === 'airbrush' ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
             title="Airbrush"
           >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
              </svg>
           </button>
        </div>

        <div className="w-px h-8 bg-gray-300 dark:bg-gray-600 mx-1"></div>

        {/* Size Slider */}
        <div className="flex items-center gap-2 flex-1 min-w-[80px]">
           <span className="text-[10px] font-bold text-gray-400 uppercase">Size</span>
           <input 
             type="range" 
             min="1" 
             max="30" 
             value={lineWidth} 
             onChange={(e) => setLineWidth(Number(e.target.value))} 
             className="w-full h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full appearance-none accent-indigo-500 cursor-pointer" 
           />
        </div>

        {/* Clear Button */}
        <button onClick={clear} className="px-3 py-2 bg-white dark:bg-gray-700 text-red-500 rounded-xl shadow-neu-flat dark:shadow-neu-dark-flat hover:text-red-600 hover:shadow-neu-pressed dark:hover:shadow-neu-dark-pressed text-xs font-bold transition-all ml-auto">
           Clear
        </button>
      </div>
      
      <canvas
        ref={canvasRef}
        width={800}
        height={500}
        className="border-none rounded-2xl bg-white cursor-crosshair w-full h-[400px] touch-none shadow-inner"
        onMouseDown={startDrawing}
        onMouseUp={stopDrawing}
        onMouseMove={draw}
        onTouchStart={startDrawing}
        onTouchEnd={stopDrawing}
        onTouchMove={draw}
      />
    </div>
  );
};

export default DrawingCanvas;
