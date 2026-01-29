import { useState, useCallback, useRef } from 'react';
import { 
  Palette, 
  Square, 
  Image as ImageIcon, 
  X,
  Upload,
  Sparkles,
  Settings2,
  AlertTriangle,
  Info
} from 'lucide-react';
import { useQR, QR_PRESETS, METALLIC_COLORS } from '@/hooks/useQRContext';
import { useToast } from '@/components/common/Toast';
import { readFileAsDataURL, validateImageFile } from '@/utils/helpers';
import AdvancedColorPicker from '@/components/common/AdvancedColorPicker';
import Select from '@/components/common/Select';
import Slider from '@/components/common/Slider';
import { cn } from '@/utils/helpers';

/**
 * Dot style options for QR code - All work with qr-code-styling
 */
const DOT_STYLES = [
  { value: 'square', label: 'Square' },
  { value: 'dots', label: 'Dots' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'extra-rounded', label: 'Extra Rounded' },
  { value: 'classy', label: 'Classy' },
  { value: 'classy-rounded', label: 'Classy Rounded' },
];

/**
 * Corner square style options - All work with qr-code-styling
 */
const CORNER_SQUARE_STYLES = [
  { value: 'square', label: 'Square' },
  { value: 'dot', label: 'Dot' },
  { value: 'extra-rounded', label: 'Extra Rounded' },
];

/**
 * Corner dot style options - All work with qr-code-styling
 */
const CORNER_DOT_STYLES = [
  { value: 'square', label: 'Square' },
  { value: 'dot', label: 'Dot' },
];

/**
 * Error correction levels
 */
const ERROR_CORRECTION_LEVELS = [
  { value: 'L', label: 'Low (7%)' },
  { value: 'M', label: 'Medium (15%)' },
  { value: 'Q', label: 'Quartile (25%)' },
  { value: 'H', label: 'High (30%)' },
];

/**
 * Shape options - Only shapes that actually work
 */
const SHAPE_OPTIONS = [
  { value: 'square', label: 'Square (Default)' },
  { value: 'circle', label: 'Circle' },
];

/**
 * Style configuration tabs - Simplified to working features only
 */
const STYLE_TABS = [
  { id: 'presets', label: 'Presets', icon: Sparkles },
  { id: 'colors', label: 'Colors', icon: Palette },
  { id: 'style', label: 'Style', icon: Square },
  { id: 'logo', label: 'Logo', icon: ImageIcon },
  { id: 'settings', label: 'Settings', icon: Settings2 },
];

/**
 * Calculate color contrast ratio for scan validation
 */
function getContrastRatio(color1, color2) {
  const getLuminance = (hex) => {
    const rgb = parseInt(hex.replace('#', ''), 16);
    const r = ((rgb >> 16) & 255) / 255;
    const g = ((rgb >> 8) & 255) / 255;
    const b = (rgb & 255) / 255;
    const toLinear = (c) => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  };
  
  try {
    const l1 = getLuminance(color1);
    const l2 = getLuminance(color2);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  } catch {
    return 21; // Assume good contrast on error
  }
}

/**
 * QR Customizer component for styling the QR code
 * Cleaned up to only show controls that actually work
 */
function QRCustomizer() {
  const { qrConfig, updateConfig, updateConfigBatch, applyPreset } = useQR();
  const { success, error } = useToast();
  const [activeTab, setActiveTab] = useState('presets');
  const fileInputRef = useRef(null);

  // Calculate contrast warning
  const contrastRatio = getContrastRatio(
    qrConfig.dotsColor || '#000000', 
    qrConfig.transparentBackground ? '#ffffff' : (qrConfig.backgroundColor || '#ffffff')
  );
  const hasContrastWarning = contrastRatio < 4;

  // Handle logo upload
  const handleLogoUpload = useCallback(async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file, 2);
    if (!validation.valid) {
      error(validation.error);
      return;
    }

    try {
      const dataUrl = await readFileAsDataURL(file);
      updateConfigBatch({
        image: dataUrl,
        errorCorrectionLevel: 'H', // Auto-set high error correction for logos
      });
      success('Logo uploaded! Error correction set to High for best results.');
    } catch (err) {
      error('Failed to upload logo');
    }
  }, [updateConfigBatch, success, error]);

  // Remove logo
  const handleRemoveLogo = useCallback(() => {
    updateConfig('image', null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [updateConfig]);

  // Render presets tab
  const renderPresets = () => (
    <div className="space-y-4">
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Quick-start templates with optimized scan reliability
      </p>
      <div className="grid grid-cols-2 gap-3">
        {Object.entries(QR_PRESETS).map(([key, preset]) => (
          <button
            key={key}
            onClick={() => applyPreset(key)}
            className={cn(
              'p-4 rounded-xl border-2 text-left transition-all',
              'hover:border-primary-500 hover:shadow-md',
              qrConfig.dotsType === preset.config.dotsType && 
              qrConfig.dotsColor === preset.config.dotsColor
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                : 'border-gray-200 dark:border-gray-700'
            )}
          >
            <div 
              className="w-10 h-10 rounded-lg mb-2"
              style={{ 
                backgroundColor: preset.config.dotsColor,
                border: preset.config.dotsColor === '#ffffff' ? '1px solid #e5e7eb' : 'none'
              }}
            />
            <p className="font-medium text-gray-900 dark:text-gray-100">{preset.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{preset.description}</p>
          </button>
        ))}
      </div>
    </div>
  );

  // Render colors tab with gradient support and contrast warnings
  const renderColors = () => (
    <div className="space-y-6">
      {/* Contrast Warning */}
      {hasContrastWarning && (
        <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-yellow-800 dark:text-yellow-200">Low Contrast Warning</p>
            <p className="text-yellow-700 dark:text-yellow-300 mt-1">
              The current colors may cause scanning issues. Try using darker foreground or lighter background colors.
            </p>
          </div>
        </div>
      )}

      <AdvancedColorPicker
        label="QR Code Color (Foreground)"
        value={qrConfig.dotsColor}
        onChange={(color) => updateConfig('dotsColor', color)}
        gradient={qrConfig.dotsGradient}
        onGradientChange={(gradient) => updateConfig('dotsGradient', gradient)}
        showContrast
        contrastWith={qrConfig.transparentBackground ? '#ffffff' : qrConfig.backgroundColor}
      />

      {/* Transparent Background Toggle */}
      <div className="space-y-2">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={qrConfig.transparentBackground || false}
            onChange={(e) => updateConfig('transparentBackground', e.target.checked)}
            className="w-5 h-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
          />
          <div>
            <span className="font-medium text-gray-700 dark:text-gray-300">Transparent Background</span>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Remove background for PNG/SVG exports (place on any color)
            </p>
          </div>
        </label>
      </div>

      {!qrConfig.transparentBackground && (
        <AdvancedColorPicker
          label="Background Color"
          value={qrConfig.backgroundColor}
          onChange={(color) => updateConfig('backgroundColor', color)}
          gradient={qrConfig.backgroundGradient}
          onGradientChange={(gradient) => updateConfig('backgroundGradient', gradient)}
        />
      )}

      <AdvancedColorPicker
        label="Corner Squares Color"
        value={qrConfig.cornersSquareColor}
        onChange={(color) => updateConfig('cornersSquareColor', color)}
        gradient={qrConfig.cornersSquareGradient}
        onGradientChange={(gradient) => updateConfig('cornersSquareGradient', gradient)}
      />
      
      <AdvancedColorPicker
        label="Corner Dots Color"
        value={qrConfig.cornersDotColor}
        onChange={(color) => updateConfig('cornersDotColor', color)}
        gradient={qrConfig.cornersDotGradient}
        onGradientChange={(gradient) => updateConfig('cornersDotGradient', gradient)}
      />
      
      {/* Quick metallic presets */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Quick Metallic Styles
        </label>
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(METALLIC_COLORS).map(([key, metallic]) => (
            <button
              key={key}
              onClick={() => {
                updateConfigBatch({
                  dotsGradient: metallic,
                  cornersSquareGradient: metallic,
                  cornersDotGradient: metallic,
                });
              }}
              className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-400 transition-all"
            >
              <div 
                className="w-full h-6 rounded"
                style={{
                  background: `linear-gradient(${metallic.rotation}deg, ${metallic.colors.map(c => `${c.color} ${c.offset * 100}%`).join(', ')})`
                }}
              />
              <span className="text-xs text-gray-600 dark:text-gray-400 mt-1 block">{metallic.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  // Render style tab - dot styles, corner styles, and shape
  const renderStyle = () => (
    <div className="space-y-6">
      <Select
        label="Dot Style"
        value={qrConfig.dotsType}
        onChange={(value) => updateConfig('dotsType', value)}
        options={DOT_STYLES}
      />
      
      <Select
        label="Corner Square Style"
        value={qrConfig.cornersSquareType}
        onChange={(value) => updateConfig('cornersSquareType', value)}
        options={CORNER_SQUARE_STYLES}
      />
      
      <Select
        label="Corner Dot Style"
        value={qrConfig.cornersDotType}
        onChange={(value) => updateConfig('cornersDotType', value)}
        options={CORNER_DOT_STYLES}
      />

      <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
        <Select
          label="QR Code Shape"
          value={qrConfig.shapeType || 'square'}
          onChange={(value) => updateConfig('shapeType', value)}
          options={SHAPE_OPTIONS}
        />
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          Circle shape creates a round QR code. Both shapes maintain full scan reliability.
        </p>
      </div>
    </div>
  );

  // Render logo tab
  const renderLogo = () => (
    <div className="space-y-6">
      {/* Logo Upload */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Center Logo
        </label>
        
        {qrConfig.image ? (
          <div className="relative w-24 h-24">
            <img 
              src={qrConfig.image} 
              alt="Logo preview" 
              className="w-full h-full object-contain rounded-lg border border-gray-200 dark:border-gray-700"
            />
            <button
              onClick={handleRemoveLogo}
              className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full p-6 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl 
                       text-gray-500 dark:text-gray-400 hover:border-primary-500 hover:text-primary-500 
                       transition-all flex flex-col items-center gap-2"
          >
            <Upload className="w-8 h-8" />
            <span className="font-medium">Click to upload logo</span>
            <span className="text-xs">PNG, JPG, SVG up to 2MB</span>
          </button>
        )}
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleLogoUpload}
          className="hidden"
        />
      </div>

      {/* Logo Size Slider */}
      {qrConfig.image && (
        <>
          <Slider
            label="Logo Size"
            value={Math.round(qrConfig.imageSize * 100)}
            onChange={(value) => updateConfig('imageSize', value / 100)}
            min={10}
            max={40}
            unit="%"
          />
          <Slider
            label="Logo Margin"
            value={qrConfig.imageMargin}
            onChange={(value) => updateConfig('imageMargin', value)}
            min={0}
            max={20}
            unit="px"
          />
        </>
      )}

      {/* Logo Tips */}
      <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-start gap-2">
        <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-700 dark:text-blue-300">
          <p className="font-medium">Logo Tips</p>
          <ul className="mt-1 list-disc list-inside space-y-1 text-blue-600 dark:text-blue-400">
            <li>Keep logo size under 30% for best scanning</li>
            <li>Use simple, high-contrast logos</li>
            <li>Error correction is auto-set to High when adding a logo</li>
          </ul>
        </div>
      </div>
    </div>
  );

  // Render settings tab
  const renderSettings = () => (
    <div className="space-y-6">
      <Select
        label="Error Correction Level"
        value={qrConfig.errorCorrectionLevel}
        onChange={(value) => updateConfig('errorCorrectionLevel', value)}
        options={ERROR_CORRECTION_LEVELS}
      />
      
      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm">
        <p className="font-medium text-gray-700 dark:text-gray-300 mb-2">About Error Correction</p>
        <ul className="text-gray-600 dark:text-gray-400 space-y-1 list-disc list-inside">
          <li><strong>Low (7%)</strong> - Smallest QR, minimal damage recovery</li>
          <li><strong>Medium (15%)</strong> - Balanced size and recovery</li>
          <li><strong>Quartile (25%)</strong> - Good recovery, recommended default</li>
          <li><strong>High (30%)</strong> - Best recovery, required for logos</li>
        </ul>
      </div>

      <Slider
        label="QR Code Size"
        value={qrConfig.width}
        onChange={(value) => updateConfigBatch({ width: value, height: value })}
        min={200}
        max={500}
        step={10}
        unit="px"
      />

      <Slider
        label="Margin (Quiet Zone)"
        value={qrConfig.margin}
        onChange={(value) => updateConfig('margin', value)}
        min={0}
        max={50}
        unit="px"
      />
      
      <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg flex items-start gap-2">
        <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-yellow-700 dark:text-yellow-300">
          <p className="font-medium">Quiet Zone Required</p>
          <p className="mt-1 text-yellow-600 dark:text-yellow-400">
            A margin of at least 10px is recommended for reliable scanning. Some scanners may fail with no margin.
          </p>
        </div>
      </div>
    </div>
  );

  // Render active tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case 'presets': return renderPresets();
      case 'colors': return renderColors();
      case 'style': return renderStyle();
      case 'logo': return renderLogo();
      case 'settings': return renderSettings();
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Customize Style
        </span>
      </div>
      
      {/* Tab Navigation */}
      <div className="flex overflow-x-auto gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl">
        {STYLE_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 rounded-lg whitespace-nowrap',
              'text-sm font-medium transition-all duration-200',
              activeTab === tab.id
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            )}
          >
            <tab.icon className="w-4 h-4" />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="animate-fade-in">
        {renderTabContent()}
      </div>
    </div>
  );
}

export default QRCustomizer;
