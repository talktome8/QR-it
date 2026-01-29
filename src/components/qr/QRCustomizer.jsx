import { useState, useCallback, useRef } from 'react';
import { 
  Palette, 
  Square, 
  Image as ImageIcon, 
  X,
  Upload,
  Sparkles,
  Settings2,
  Shapes,
  Undo2,
  Redo2
} from 'lucide-react';
import { useQR, QR_PRESETS, METALLIC_COLORS, SHAPE_PRESETS } from '@/hooks/useQRContext';
import { useHistory } from '@/hooks/useHistory';
import { useToast } from '@/components/common/Toast';
import { readFileAsDataURL, validateImageFile } from '@/utils/helpers';
import AdvancedColorPicker from '@/components/common/AdvancedColorPicker';
import ShapeEditor from '@/components/common/ShapeEditor';
import Select from '@/components/common/Select';
import Slider from '@/components/common/Slider';
import { cn } from '@/utils/helpers';

/**
 * Dot style options for QR code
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
 * Corner square style options
 */
const CORNER_SQUARE_STYLES = [
  { value: 'square', label: 'Square' },
  { value: 'dot', label: 'Dot' },
  { value: 'extra-rounded', label: 'Extra Rounded' },
];

/**
 * Corner dot style options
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
 * Style configuration tabs
 */
const STYLE_TABS = [
  { id: 'presets', label: 'Presets', icon: Sparkles },
  { id: 'colors', label: 'Colors', icon: Palette },
  { id: 'shape', label: 'Shape', icon: Square },
  { id: 'mask', label: 'Mask', icon: Shapes },
  { id: 'logo', label: 'Logo', icon: ImageIcon },
  { id: 'advanced', label: 'Advanced', icon: Settings2 },
];

/**
 * QR Customizer component for styling the QR code
 */
function QRCustomizer() {
  const { qrConfig, updateConfig, updateConfigBatch, applyPreset } = useQR();
  const { success, error } = useToast();
  const [activeTab, setActiveTab] = useState('presets');
  const fileInputRef = useRef(null);
  
  // History for undo/redo
  const { pushState, undo, redo, canUndo, canRedo } = useHistory();
  
  // Wrapper to save state before changes
  const saveAndUpdate = useCallback((key, value) => {
    pushState(qrConfig);
    updateConfig(key, value);
  }, [pushState, qrConfig, updateConfig]);
  
  const saveAndUpdateBatch = useCallback((updates) => {
    pushState(qrConfig);
    updateConfigBatch(updates);
  }, [pushState, qrConfig, updateConfigBatch]);
  
  // Handle undo
  const handleUndo = useCallback(() => {
    const prevState = undo();
    if (prevState) {
      updateConfigBatch(prevState);
    }
  }, [undo, updateConfigBatch]);
  
  // Handle redo
  const handleRedo = useCallback(() => {
    const nextState = redo();
    if (nextState) {
      updateConfigBatch(nextState);
    }
  }, [redo, updateConfigBatch]);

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
      success('Logo uploaded successfully');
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
              ? 'border-primary-500 bg-primary-50'
              : 'border-gray-200'
          )}
        >
          <div 
            className="w-10 h-10 rounded-lg mb-2"
            style={{ 
              backgroundColor: preset.config.dotsColor,
              border: preset.config.dotsColor === '#ffffff' ? '1px solid #e5e7eb' : 'none'
            }}
          />
          <p className="font-medium text-gray-900">{preset.name}</p>
          <p className="text-xs text-gray-500 mt-0.5">{preset.description}</p>
        </button>
      ))}
    </div>
  );

  // Render colors tab with advanced gradient support
  const renderColors = () => (
    <div className="space-y-6">
      <AdvancedColorPicker
        label="Dots/Modules Color"
        value={qrConfig.dotsColor}
        onChange={(color) => {
          pushState(qrConfig);
          updateConfig('dotsColor', color);
        }}
        gradient={qrConfig.dotsGradient}
        onGradientChange={(gradient) => {
          pushState(qrConfig);
          updateConfig('dotsGradient', gradient);
        }}
        showContrast
        contrastWith={qrConfig.backgroundColor}
      />
      <AdvancedColorPicker
        label="Background Color"
        value={qrConfig.backgroundColor}
        onChange={(color) => {
          pushState(qrConfig);
          updateConfig('backgroundColor', color);
        }}
        gradient={qrConfig.backgroundGradient}
        onGradientChange={(gradient) => {
          pushState(qrConfig);
          updateConfig('backgroundGradient', gradient);
        }}
      />
      <AdvancedColorPicker
        label="Corner Squares Color"
        value={qrConfig.cornersSquareColor}
        onChange={(color) => {
          pushState(qrConfig);
          updateConfigBatch({
            cornersSquareColor: color,
          });
        }}
        gradient={qrConfig.cornersSquareGradient}
        onGradientChange={(gradient) => {
          pushState(qrConfig);
          updateConfig('cornersSquareGradient', gradient);
        }}
      />
      <AdvancedColorPicker
        label="Corner Dots Color"
        value={qrConfig.cornersDotColor}
        onChange={(color) => {
          pushState(qrConfig);
          updateConfig('cornersDotColor', color);
        }}
        gradient={qrConfig.cornersDotGradient}
        onGradientChange={(gradient) => {
          pushState(qrConfig);
          updateConfig('cornersDotGradient', gradient);
        }}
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
                pushState(qrConfig);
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

  // Render shape tab
  const renderShape = () => (
    <div className="space-y-6">
      <Select
        label="Dot Style"
        value={qrConfig.dotsType}
        onChange={(value) => {
          pushState(qrConfig);
          updateConfig('dotsType', value);
        }}
        options={DOT_STYLES}
      />
      <Select
        label="Corner Square Style"
        value={qrConfig.cornersSquareType}
        onChange={(value) => {
          pushState(qrConfig);
          updateConfig('cornersSquareType', value);
        }}
        options={CORNER_SQUARE_STYLES}
      />
      <Select
        label="Corner Dot Style"
        value={qrConfig.cornersDotType}
        onChange={(value) => {
          pushState(qrConfig);
          updateConfig('cornersDotType', value);
        }}
        options={CORNER_DOT_STYLES}
      />
      
      {/* Dot size multiplier */}
      <Slider
        label="Dot Size"
        value={Math.round((qrConfig.dotsSize || 1) * 100)}
        onChange={(value) => {
          pushState(qrConfig);
          updateConfig('dotsSize', value / 100);
        }}
        min={50}
        max={150}
        unit="%"
      />
    </div>
  );
  
  // Render mask/shape tab
  const renderMask = () => (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          QR Code Shape Mask
        </label>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Apply a shape mask to create uniquely shaped QR codes
        </p>
      </div>
      
      <ShapeEditor
        value={qrConfig.shapeType || 'square'}
        customSvg={qrConfig.customShapeSvg}
        onChange={(shape) => {
          pushState(qrConfig);
          updateConfig('shapeType', shape);
        }}
        onCustomSvgChange={(svg) => {
          pushState(qrConfig);
          updateConfig('customShapeSvg', svg);
        }}
      />
      
      {/* Preview of current mask */}
      {qrConfig.shapeType && qrConfig.shapeType !== 'square' && (
        <div className="p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
          <p className="text-sm text-primary-700 dark:text-primary-300">
            <strong>Active Mask:</strong> {SHAPE_PRESETS[qrConfig.shapeType]?.name || 'Custom Shape'}
          </p>
          <p className="text-xs text-primary-600 dark:text-primary-400 mt-1">
            Note: Shape masks are applied visually. Ensure the QR remains scannable.
          </p>
        </div>
      )}
    </div>
  );

  // Render logo tab
  const renderLogo = () => (
    <div className="space-y-6">
      {/* Logo Upload */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Center Logo
        </label>
        
        {qrConfig.image ? (
          <div className="relative w-24 h-24">
            <img 
              src={qrConfig.image} 
              alt="Logo preview" 
              className="w-full h-full object-contain rounded-lg border border-gray-200"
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
            className="w-full p-6 border-2 border-dashed border-gray-300 rounded-xl 
                       text-gray-500 hover:border-primary-500 hover:text-primary-500 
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
            max={50}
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
      <div className="p-4 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-700">
          <strong>Tip:</strong> For best scanning results, keep the logo size 
          under 30% and use high error correction.
        </p>
      </div>
    </div>
  );

  // Render advanced tab
  const renderAdvanced = () => (
    <div className="space-y-6">
      <Select
        label="Error Correction Level"
        value={qrConfig.errorCorrectionLevel}
        onChange={(value) => updateConfig('errorCorrectionLevel', value)}
        options={ERROR_CORRECTION_LEVELS}
      />
      <div className="p-4 bg-gray-50 rounded-lg text-sm text-gray-600">
        <p className="font-medium text-gray-700 mb-1">About Error Correction</p>
        <p>Higher error correction allows the QR code to be scanned even if partially damaged or obscured. Use "High" when adding a logo.</p>
      </div>

      <Slider
        label="QR Code Size"
        value={qrConfig.width}
        onChange={(value) => updateConfigBatch({ width: value, height: value })}
        min={150}
        max={500}
        step={10}
        unit="px"
      />

      <Slider
        label="Margin"
        value={qrConfig.margin}
        onChange={(value) => updateConfig('margin', value)}
        min={0}
        max={50}
        unit="px"
      />
    </div>
  );

  // Render active tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case 'presets': return renderPresets();
      case 'colors': return renderColors();
      case 'shape': return renderShape();
      case 'mask': return renderMask();
      case 'logo': return renderLogo();
      case 'advanced': return renderAdvanced();
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Undo/Redo controls */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Customize Style
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={undo}
            disabled={!canUndo}
            className={cn(
              'p-2 rounded-lg transition-colors',
              canUndo 
                ? 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300' 
                : 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
            )}
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={redo}
            disabled={!canRedo}
            className={cn(
              'p-2 rounded-lg transition-colors',
              canRedo 
                ? 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300' 
                : 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
            )}
            title="Redo (Ctrl+Y)"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>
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
