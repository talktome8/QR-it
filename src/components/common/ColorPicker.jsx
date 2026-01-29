import { useState, useCallback, useRef } from 'react';
import { HexColorPicker } from 'react-colorful';
import { cn } from '@/utils/helpers';

/**
 * Color Picker component with preset colors and custom picker
 */
function ColorPicker({ 
  label, 
  value = '#000000', 
  onChange, 
  presets = [],
  className 
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const defaultPresets = [
    '#000000', '#ffffff', '#374151', '#6b7280',
    '#ef4444', '#f97316', '#eab308', '#22c55e',
    '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899',
  ];

  const colorPresets = presets.length > 0 ? presets : defaultPresets;

  const handlePresetClick = useCallback((color) => {
    onChange(color);
  }, [onChange]);

  // Close picker when clicking outside
  const handleBlur = useCallback((e) => {
    if (!containerRef.current?.contains(e.relatedTarget)) {
      setIsOpen(false);
    }
  }, []);

  return (
    <div 
      className={cn('space-y-2', className)} 
      ref={containerRef}
      onBlur={handleBlur}
    >
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      
      <div className="flex items-center gap-3">
        {/* Color preview button */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            'w-10 h-10 rounded-lg border-2 border-gray-200 shadow-sm',
            'transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary-500',
            isOpen && 'ring-2 ring-primary-500'
          )}
          style={{ backgroundColor: value }}
          aria-label="Open color picker"
        />

        {/* Hex input */}
        <input
          type="text"
          value={value}
          onChange={(e) => {
            const val = e.target.value;
            if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) {
              onChange(val);
            }
          }}
          className="w-24 px-3 py-2 text-sm font-mono rounded-lg border border-gray-200 
                     focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          placeholder="#000000"
        />
      </div>

      {/* Color picker dropdown */}
      {isOpen && (
        <div className="p-4 bg-white rounded-xl shadow-xl border border-gray-100 animate-fade-in">
          {/* Color picker */}
          <HexColorPicker color={value} onChange={onChange} />
          
          {/* Preset colors */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs font-medium text-gray-500 mb-2">Presets</p>
            <div className="grid grid-cols-6 gap-2">
              {colorPresets.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => handlePresetClick(color)}
                  className={cn(
                    'w-8 h-8 rounded-lg border-2 transition-all duration-150',
                    'hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary-500',
                    value === color ? 'border-primary-500 scale-110' : 'border-transparent'
                  )}
                  style={{ backgroundColor: color }}
                  aria-label={`Select color ${color}`}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ColorPicker;
