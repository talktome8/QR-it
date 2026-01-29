import QRCodeStyling from 'qr-code-styling';
import { saveAs } from 'file-saver';

/**
 * QR Code Generation Service
 * Handles all QR code generation, validation, and export operations
 */

/**
 * Converts our gradient format to qr-code-styling gradient format
 * @param {Object} gradient - Our gradient config
 * @returns {Object} - qr-code-styling gradient config
 */
function convertGradient(gradient) {
  if (!gradient) return undefined;
  
  return {
    type: gradient.type || 'linear',
    rotation: gradient.rotation || 0,
    colorStops: gradient.colors.map(stop => ({
      offset: stop.offset,
      color: stop.color
    }))
  };
}

/**
 * Maps our config to qr-code-styling options
 * @param {Object} config - Our QR configuration object
 * @returns {Object} - qr-code-styling compatible options
 */
function mapConfigToOptions(config) {
  const options = {
    width: config.width || 300,
    height: config.height || 300,
    data: config.data || '',
    margin: config.margin || 10,
    qrOptions: {
      typeNumber: 0, // Auto-detect
      mode: 'Byte',
      errorCorrectionLevel: config.errorCorrectionLevel || 'Q',
    },
    dotsOptions: {
      type: config.dotsType || 'rounded',
      color: config.dotsColor || '#000000',
    },
    cornersSquareOptions: {
      type: config.cornersSquareType || 'extra-rounded',
      color: config.cornersSquareColor || '#000000',
    },
    cornersDotOptions: {
      type: config.cornersDotType || 'dot',
      color: config.cornersDotColor || '#000000',
    },
    backgroundOptions: {
      color: config.backgroundColor || '#ffffff',
    },
  };
  
  // Apply gradients if available
  if (config.dotsGradient) {
    options.dotsOptions.gradient = convertGradient(config.dotsGradient);
  }
  
  if (config.cornersSquareGradient) {
    options.cornersSquareOptions.gradient = convertGradient(config.cornersSquareGradient);
  }
  
  if (config.cornersDotGradient) {
    options.cornersDotOptions.gradient = convertGradient(config.cornersDotGradient);
  }
  
  if (config.backgroundGradient) {
    options.backgroundOptions.gradient = convertGradient(config.backgroundGradient);
  }

  // Add image/logo if provided
  if (config.image) {
    options.image = config.image;
    options.imageOptions = {
      crossOrigin: 'anonymous',
      margin: config.imageMargin || 5,
      imageSize: config.imageSize || 0.4,
      hideBackgroundDots: true,
    };
  }

  // Handle shape (circle mask) or custom shapes
  if (config.shapeType === 'circle') {
    options.shape = 'circle';
  } else if (config.shape === 'circle') {
    options.shape = 'circle';
  }

  return options;
}

/**
 * Creates a QRCodeStyling instance
 * @param {Object} config - QR configuration
 * @returns {QRCodeStyling} - QR code instance
 */
export function createQRCode(config) {
  const options = mapConfigToOptions(config);
  return new QRCodeStyling(options);
}

/**
 * Renders QR code to a DOM element
 * @param {QRCodeStyling} qrCode - QR code instance
 * @param {HTMLElement} container - Container element
 */
export function renderQRCode(qrCode, container) {
  if (container) {
    container.innerHTML = '';
    qrCode.append(container);
  }
}

/**
 * Updates an existing QR code with new options
 * @param {QRCodeStyling} qrCode - QR code instance
 * @param {Object} config - New configuration
 */
export function updateQRCode(qrCode, config) {
  const options = mapConfigToOptions(config);
  qrCode.update(options);
}

/**
 * Downloads QR code as PNG
 * @param {QRCodeStyling} qrCode - QR code instance
 * @param {string} filename - Filename without extension
 */
export async function downloadAsPNG(qrCode, filename = 'qr-code') {
  try {
    await qrCode.download({
      name: filename,
      extension: 'png',
    });
    return { success: true };
  } catch (error) {
    console.error('Error downloading PNG:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Downloads QR code as SVG
 * @param {QRCodeStyling} qrCode - QR code instance
 * @param {string} filename - Filename without extension
 */
export async function downloadAsSVG(qrCode, filename = 'qr-code') {
  try {
    await qrCode.download({
      name: filename,
      extension: 'svg',
    });
    return { success: true };
  } catch (error) {
    console.error('Error downloading SVG:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Gets the raw data URL of the QR code (for previews/sharing)
 * @param {QRCodeStyling} qrCode - QR code instance
 * @returns {Promise<string>} - Data URL
 */
export async function getQRDataURL(qrCode) {
  try {
    const blob = await qrCode.getRawData('png');
    return URL.createObjectURL(blob);
  } catch (error) {
    console.error('Error getting data URL:', error);
    return null;
  }
}

/**
 * Validates if the input is a valid URL
 * @param {string} input - Input string to validate
 * @returns {boolean}
 */
export function isValidURL(input) {
  try {
    new URL(input);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validates QR code content
 * @param {string} data - Data to encode
 * @returns {Object} - Validation result with type and message
 */
export function validateQRData(data) {
  if (!data || data.trim() === '') {
    return {
      valid: false,
      type: 'empty',
      message: 'Please enter a URL or text to generate a QR code',
    };
  }

  // Check length (QR codes have a character limit based on error correction)
  const maxLength = 2953; // Max for error correction level L
  if (data.length > maxLength) {
    return {
      valid: false,
      type: 'too-long',
      message: `Content is too long. Maximum ${maxLength} characters allowed.`,
    };
  }

  // Detect content type
  let type = 'text';
  
  if (isValidURL(data)) {
    type = 'url';
  } else if (data.startsWith('mailto:')) {
    type = 'email';
  } else if (data.startsWith('tel:')) {
    type = 'phone';
  } else if (data.startsWith('sms:')) {
    type = 'sms';
  } else if (data.startsWith('WIFI:')) {
    type = 'wifi';
  } else if (data.startsWith('BEGIN:VCARD')) {
    type = 'vcard';
  }

  return {
    valid: true,
    type,
    message: `Valid ${type} content`,
  };
}

/**
 * Calculates optimal error correction level based on logo size
 * Higher error correction allows for more logo coverage
 * @param {boolean} hasLogo - Whether a logo is included
 * @param {number} logoSize - Logo size (0-1)
 * @returns {string} - Error correction level (L, M, Q, H)
 */
export function calculateErrorCorrection(hasLogo, logoSize = 0.3) {
  if (!hasLogo) return 'M';
  
  if (logoSize <= 0.2) return 'M';
  if (logoSize <= 0.3) return 'Q';
  return 'H'; // Maximum error correction for larger logos
}

/**
 * Generates a shareable configuration string
 * @param {Object} config - QR configuration
 * @returns {string} - Base64 encoded config string
 */
export function generateShareableConfig(config) {
  // Remove non-shareable properties (like the image blob)
  const shareableConfig = { ...config };
  delete shareableConfig.image; // Can't share blob URLs
  
  return btoa(JSON.stringify(shareableConfig));
}

/**
 * Parses a shareable configuration string
 * @param {string} encoded - Base64 encoded config string
 * @returns {Object|null} - Parsed config or null if invalid
 */
export function parseShareableConfig(encoded) {
  try {
    return JSON.parse(atob(encoded));
  } catch {
    return null;
  }
}

/**
 * Presets data templates for common use cases
 */
export const DATA_TEMPLATES = {
  url: {
    label: 'Website URL',
    placeholder: 'https://example.com',
    prefix: '',
  },
  email: {
    label: 'Email Address',
    placeholder: 'hello@example.com',
    prefix: 'mailto:',
  },
  phone: {
    label: 'Phone Number',
    placeholder: '+1234567890',
    prefix: 'tel:',
  },
  sms: {
    label: 'SMS',
    placeholder: '+1234567890',
    prefix: 'sms:',
  },
  wifi: {
    label: 'WiFi Network',
    placeholder: 'NetworkName',
    format: (ssid, password, encryption = 'WPA') => 
      `WIFI:T:${encryption};S:${ssid};P:${password};;`,
  },
  text: {
    label: 'Plain Text',
    placeholder: 'Enter your text here...',
    prefix: '',
  },
};

/**
 * Downloads QR code as PDF
 * Creates a simple PDF document with the QR code centered
 * @param {QRCodeStyling} qrCode - QR code instance
 * @param {string} filename - Filename without extension
 * @param {Object} options - PDF options (size, title, etc.)
 */
export async function downloadAsPDF(qrCode, filename = 'qr-code', options = {}) {
  try {
    const {
      pageSize = 'A4',
      title = '',
      subtitle = '',
      qrSize = 200,
    } = options;
    
    // Get QR as SVG data
    const svgData = await qrCode.getRawData('svg');
    const svgText = await svgData.text();
    
    // Page dimensions in points (1 inch = 72 points)
    const pageSizes = {
      A4: { width: 595, height: 842 },
      A5: { width: 420, height: 595 },
      Letter: { width: 612, height: 792 },
      Square: { width: 400, height: 400 },
    };
    
    const page = pageSizes[pageSize] || pageSizes.A4;
    const centerX = page.width / 2;
    const centerY = page.height / 2;
    
    // Create SVG wrapper for PDF
    const pdfContent = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${page.width}" height="${page.height}" viewBox="0 0 ${page.width} ${page.height}">
        <rect width="100%" height="100%" fill="white"/>
        ${title ? `<text x="${centerX}" y="60" font-family="Arial, sans-serif" font-size="24" font-weight="bold" text-anchor="middle" fill="#1a1a1a">${title}</text>` : ''}
        ${subtitle ? `<text x="${centerX}" y="90" font-family="Arial, sans-serif" font-size="14" text-anchor="middle" fill="#666666">${subtitle}</text>` : ''}
        <g transform="translate(${centerX - qrSize / 2}, ${centerY - qrSize / 2})">
          <g transform="scale(${qrSize / 300})">
            ${svgText.replace(/<svg[^>]*>/, '').replace('</svg>', '')}
          </g>
        </g>
        <text x="${centerX}" y="${page.height - 30}" font-family="Arial, sans-serif" font-size="10" text-anchor="middle" fill="#999999">Generated with QR-it</text>
      </svg>
    `;
    
    // Convert to blob and download
    const blob = new Blob([pdfContent], { type: 'image/svg+xml' });
    saveAs(blob, `${filename}.svg`); // For now, save as SVG (PDF requires additional library)
    
    return { success: true, note: 'Saved as SVG (PDF requires jsPDF library)' };
  } catch (error) {
    console.error('Error creating PDF:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Print-ready export with specified DPI
 * @param {QRCodeStyling} qrCode - QR code instance
 * @param {number} dpi - Dots per inch (default 300 for print)
 * @param {number} physicalSize - Physical size in inches
 */
export async function exportForPrint(qrCode, dpi = 300, physicalSize = 2) {
  try {
    // Calculate pixel dimensions for the target DPI
    const pixelSize = dpi * physicalSize;
    
    // Create a new QR code instance with high resolution
    const printConfig = {
      ...qrCode._options,
      width: pixelSize,
      height: pixelSize,
    };
    
    const printQR = new QRCodeStyling(printConfig);
    
    await printQR.download({
      name: `qr-code-print-${dpi}dpi`,
      extension: 'png',
    });
    
    return { success: true, dimensions: `${pixelSize}x${pixelSize}px @ ${dpi}DPI` };
  } catch (error) {
    console.error('Error exporting for print:', error);
    return { success: false, error: error.message };
  }
}

export default {
  createQRCode,
  renderQRCode,
  updateQRCode,
  downloadAsPNG,
  downloadAsSVG,
  downloadAsPDF,
  exportForPrint,
  getQRDataURL,
  validateQRData,
  isValidURL,
  calculateErrorCorrection,
  generateShareableConfig,
  parseShareableConfig,
  DATA_TEMPLATES,
};
