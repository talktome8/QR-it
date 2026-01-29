import { useState, useRef, useCallback, useEffect } from 'react';
import { 
  Shapes, 
  Upload, 
  Trash2, 
  RotateCcw, 
  Download,
  Check,
  Square,
  Circle,
  Heart,
  Star,
  Shield,
  Hexagon,
  Diamond
} from 'lucide-react';
import { SHAPE_PRESETS } from '@/hooks/useQRContext';

/**
 * Shape icons mapping
 */
const SHAPE_ICONS = {
  square: Square,
  circle: Circle,
  rounded: Square, // Will style it rounded
  hexagon: Hexagon,
  heart: Heart,
  star: Star,
  shield: Shield,
  diamond: Diamond,
};

/**
 * SVG Shape Preview component
 */
function ShapePreview({ shape, svg, selected, onClick, size = 48 }) {
  const Icon = SHAPE_ICONS[shape];
  
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
        selected 
          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' 
          : 'border-slate-200 dark:border-slate-700 hover:border-primary-300'
      }`}
    >
      {svg ? (
        <svg 
          width={size} 
          height={size} 
          viewBox="0 0 100 100"
          className="text-slate-700 dark:text-slate-300"
          fill="currentColor"
        >
          <g dangerouslySetInnerHTML={{ __html: svg }} />
        </svg>
      ) : Icon ? (
        <Icon 
          size={size} 
          className={`${selected ? 'text-primary-600' : 'text-slate-600 dark:text-slate-400'} ${shape === 'rounded' ? 'rounded-lg' : ''}`}
        />
      ) : null}
      <span className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400 capitalize">
        {SHAPE_PRESETS[shape]?.name || shape}
      </span>
    </button>
  );
}

/**
 * Custom SVG editor with path drawing
 */
function CustomSVGEditor({ value, onChange }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [points, setPoints] = useState([]);
  const [tool, setTool] = useState('pen'); // 'pen', 'line', 'curve'

  const handleMouseDown = useCallback((e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    setIsDrawing(true);
    setPoints(prev => [...prev, { x, y }]);
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (!isDrawing || tool !== 'pen') return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    const lastPoint = points[points.length - 1];
    if (lastPoint) {
      const dist = Math.hypot(x - lastPoint.x, y - lastPoint.y);
      if (dist > 5) {
        setPoints(prev => [...prev, { x, y }]);
      }
    }
  }, [isDrawing, points, tool]);

  const handleMouseUp = useCallback(() => {
    setIsDrawing(false);
  }, []);

  // Generate SVG path from points
  const generatePath = useCallback(() => {
    if (points.length < 2) return '';
    
    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      path += ` L ${points[i].x} ${points[i].y}`;
    }
    path += ' Z';
    
    return `<path d="${path}"/>`;
  }, [points]);

  // Apply the custom shape
  const applyShape = useCallback(() => {
    const svg = generatePath();
    if (svg && onChange) {
      onChange(svg);
    }
  }, [generatePath, onChange]);

  const clearCanvas = () => {
    setPoints([]);
  };

  return (
    <div className="space-y-4">
      {/* Canvas */}
      <div 
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="w-full aspect-square bg-slate-100 dark:bg-slate-700 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 cursor-crosshair relative overflow-hidden"
      >
        <svg 
          viewBox="0 0 100 100" 
          className="absolute inset-0 w-full h-full"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.5"
        >
          {/* Grid lines */}
          {[...Array(10)].map((_, i) => (
            <g key={i} className="text-slate-300 dark:text-slate-600">
              <line x1={i * 10} y1="0" x2={i * 10} y2="100" />
              <line x1="0" y1={i * 10} x2="100" y2={i * 10} />
            </g>
          ))}
          
          {/* Drawn shape */}
          {points.length > 1 && (
            <path 
              d={`M ${points.map(p => `${p.x} ${p.y}`).join(' L ')}${points.length > 2 ? ' Z' : ''}`}
              fill="rgba(99, 102, 241, 0.2)"
              stroke="#6366f1"
              strokeWidth="2"
            />
          )}
          
          {/* Points */}
          {points.map((point, i) => (
            <circle 
              key={i}
              cx={point.x}
              cy={point.y}
              r="2"
              fill="#6366f1"
            />
          ))}
        </svg>
        
        {points.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-slate-400 dark:text-slate-500">
            <span className="text-sm">Click to draw shape</span>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex gap-2">
        <button
          onClick={clearCanvas}
          className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Clear
        </button>
        <button
          onClick={applyShape}
          disabled={points.length < 3}
          className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Check className="w-4 h-4" />
          Apply
        </button>
      </div>
    </div>
  );
}

/**
 * Shape Editor Component
 * Allows selecting preset shapes or creating custom ones
 */
export function ShapeEditor({ 
  value = 'square', 
  customSvg = null,
  onChange, 
  onCustomSvgChange,
  className = '' 
}) {
  const [activeTab, setActiveTab] = useState('presets');
  const fileInputRef = useRef(null);

  // Handle SVG file upload
  const handleFileUpload = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.includes('svg')) {
      alert('Please upload an SVG file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const svgContent = event.target?.result;
      if (svgContent) {
        // Extract just the inner content of the SVG
        const parser = new DOMParser();
        const doc = parser.parseFromString(svgContent, 'image/svg+xml');
        const svgElement = doc.querySelector('svg');
        if (svgElement) {
          const innerContent = svgElement.innerHTML;
          if (onCustomSvgChange) {
            onCustomSvgChange(innerContent);
            onChange?.('custom');
          }
        }
      }
    };
    reader.readAsText(file);
  }, [onChange, onCustomSvgChange]);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Tab selector */}
      <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
        <button
          onClick={() => setActiveTab('presets')}
          className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded text-sm font-medium transition-colors ${
            activeTab === 'presets' 
              ? 'bg-white dark:bg-slate-700 shadow text-primary-600' 
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Shapes className="w-4 h-4" />
          Presets
        </button>
        <button
          onClick={() => setActiveTab('custom')}
          className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded text-sm font-medium transition-colors ${
            activeTab === 'custom' 
              ? 'bg-white dark:bg-slate-700 shadow text-primary-600' 
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Upload className="w-4 h-4" />
          Custom
        </button>
      </div>

      {/* Preset shapes */}
      {activeTab === 'presets' && (
        <div className="grid grid-cols-4 gap-2">
          {Object.entries(SHAPE_PRESETS).map(([key, preset]) => (
            <ShapePreview
              key={key}
              shape={key}
              svg={preset.svg}
              selected={value === key}
              onClick={() => onChange?.(key)}
              size={36}
            />
          ))}
        </div>
      )}

      {/* Custom shape editor */}
      {activeTab === 'custom' && (
        <div className="space-y-4">
          {/* Upload SVG */}
          <div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 p-4 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl hover:border-primary-400 dark:hover:border-primary-500 transition-colors"
            >
              <Upload className="w-5 h-5 text-slate-500" />
              <span className="text-sm text-slate-600 dark:text-slate-400">
                Upload SVG File
              </span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".svg,image/svg+xml"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-700" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-3 bg-white dark:bg-slate-800 text-sm text-slate-500">
                or draw your own
              </span>
            </div>
          </div>

          {/* Draw custom shape */}
          <CustomSVGEditor 
            value={customSvg}
            onChange={(svg) => {
              onCustomSvgChange?.(svg);
              onChange?.('custom');
            }}
          />

          {/* Current custom shape preview */}
          {customSvg && value === 'custom' && (
            <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
              <svg 
                width={48} 
                height={48} 
                viewBox="0 0 100 100"
                className="text-primary-600"
                fill="currentColor"
              >
                <g dangerouslySetInnerHTML={{ __html: customSvg }} />
              </svg>
              <div className="flex-1">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Custom Shape Applied
                </span>
                <p className="text-xs text-slate-500">Your custom mask is active</p>
              </div>
              <button
                onClick={() => {
                  onCustomSvgChange?.(null);
                  onChange?.('square');
                }}
                className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ShapeEditor;
