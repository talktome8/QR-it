# QR-it 🎨

A modern, feature-rich web application for generating custom-designed QR codes. Built with React, Vite, and Tailwind CSS.

![QR-it Preview](./docs/preview.png)

## ✨ Features

### Core Functionality
- **Universal QR Generation**: Generate QR codes for URLs, text, email, phone, SMS, WiFi networks, and vCards
- **Real-time Preview**: See changes instantly as you customize your design
- **High Reliability**: All QR codes are validated for scannability
- **Multiple Export Formats**: Download as high-quality PNG, SVG, or print-ready high-DPI images

### Advanced Customization
- **Gradient Colors**: Apply linear or radial gradients to dots, corners, and backgrounds
- **Metallic Presets**: Gold, Silver, Bronze, Rose Gold, Chrome, and Holographic finishes
- **Multiple Dot Styles**: Square, dots, rounded, extra-rounded, classy, and classy-rounded
- **Corner Styles**: Customize corner squares and corner dots independently
- **Shape Masks**: Circle, rounded, hexagon, heart, star, shield, diamond - or upload custom SVG
- **Logo Integration**: Add your brand logo with automatic error correction adjustment
- **Contrast Validation**: Real-time WCAG contrast checking for scannable designs

### User Experience
- **Dark/Light Mode**: Toggle between dark and light themes, with system preference detection
- **Undo/Redo**: Full history management for design changes
- **Pre-made Templates**: Quick-start templates for common use cases
- **Style Presets**: One-click presets (Classic, Social, Business, Payment, Creative, Minimal)
- **Save & Share**: Save designs locally and share via unique URLs
- **Responsive Design**: Works beautifully on desktop and mobile devices
- **Accessibility**: WCAG compliant with keyboard navigation support

### Export Options
- **PNG**: Web-optimized raster images
- **SVG**: Scalable vector graphics for design tools
- **Print-Ready**: High-resolution exports at 300 DPI for professional printing

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/qr-it.git
cd qr-it

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:3000`

### Build for Production

```bash
# Create production build
npm run build

# Preview production build
npm run preview
```

## 📁 Project Structure

```
qr-it/
├── public/
│   └── favicon.svg           # App favicon
├── src/
│   ├── assets/               # Static assets (images, icons)
│   ├── components/
│   │   ├── common/           # Reusable UI components
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── ColorPicker.jsx
│   │   │   ├── AdvancedColorPicker.jsx  # Gradient & metallic colors
│   │   │   ├── ShapeEditor.jsx          # Shape mask editor
│   │   │   ├── Select.jsx
│   │   │   ├── Slider.jsx
│   │   │   ├── Tabs.jsx
│   │   │   ├── Card.jsx
│   │   │   └── Toast.jsx
│   │   ├── layout/           # Layout components
│   │   │   ├── Layout.jsx
│   │   │   ├── Header.jsx
│   │   │   └── Footer.jsx
│   │   └── qr/               # QR-specific components
│   │       ├── QRPreview.jsx
│   │       ├── QRInput.jsx
│   │       ├── QRCustomizer.jsx
│   │       └── QRValidator.jsx   # Scan validation
│   ├── hooks/                # Custom React hooks
│   │   ├── useQRContext.jsx  # Global QR state management
│   │   ├── useHistory.jsx    # Undo/redo functionality
│   │   ├── useTheme.jsx      # Dark/light mode
│   │   ├── useForm.js
│   │   ├── useLocalStorage.js
│   │   └── useDebounce.js
│   ├── pages/                # Route pages
│   │   ├── HomePage.jsx
│   │   ├── GeneratorPage.jsx
│   │   ├── TemplatesPage.jsx
│   │   └── SavedPage.jsx
│   ├── services/             # Business logic & API
│   │   ├── qrService.js      # QR generation logic
│   │   └── storageService.js # Local storage operations
│   ├── styles/
│   │   └── index.css         # Global styles & Tailwind
│   ├── utils/                # Utility functions
│   │   ├── helpers.js
│   │   └── validators.js
│   ├── App.jsx               # Main App component
│   └── main.jsx              # Entry point
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── README.md
```

## 🏗️ Architecture

### State Management
The app uses React Context for global state management via `useQRContext`. This provides:
- Current QR configuration
- Saved designs management
- Preset application
- Shareable link generation

### QR Generation
QR codes are generated using `qr-code-styling`, which provides:
- High-quality rendering
- Extensive customization options
- Logo embedding support
- SVG and PNG export

### Styling
- **Tailwind CSS** for utility-first styling
- **CSS Variables** for theme tokens
- **Component-level styles** for complex animations

## 🎨 Customization Guide

### Adding New Presets

Edit `src/hooks/useQRContext.jsx`:

```javascript
export const QR_PRESETS = {
  // ... existing presets
  myCustomPreset: {
    name: 'My Custom',
    description: 'Description here',
    config: {
      ...DEFAULT_QR_CONFIG,
      dotsType: 'rounded',
      dotsColor: '#your-color',
      // ... other options
    },
  },
};
```

### Adding New Templates

Edit `src/pages/TemplatesPage.jsx`:

```javascript
const TEMPLATES = [
  // ... existing templates
  {
    id: 'my-template',
    name: 'My Template',
    description: 'Template description',
    icon: '🎯',
    preset: 'default',
    placeholder: 'https://example.com',
    category: 'Custom',
  },
];
```

### Extending QR Options

The `qrService.js` maps our config to `qr-code-styling` options. To add new options:

1. Add the option to `DEFAULT_QR_CONFIG` in `useQRContext.jsx`
2. Map it in `mapConfigToOptions()` in `qrService.js`
3. Add UI controls in `QRCustomizer.jsx`

## 🔧 Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `data` | string | `''` | Content to encode |
| `width` | number | `300` | QR code width in pixels |
| `height` | number | `300` | QR code height in pixels |
| `margin` | number | `10` | Margin around QR code |
| `dotsType` | string | `'rounded'` | Dot style |
| `dotsColor` | string | `'#000000'` | Dot color |
| `cornersSquareType` | string | `'extra-rounded'` | Corner square style |
| `cornersSquareColor` | string | `'#000000'` | Corner square color |
| `cornersDotType` | string | `'dot'` | Corner dot style |
| `cornersDotColor` | string | `'#000000'` | Corner dot color |
| `backgroundColor` | string | `'#ffffff'` | Background color |
| `image` | string | `null` | Logo image URL/data URL |
| `imageSize` | number | `0.4` | Logo size (0.1-0.5) |
| `errorCorrectionLevel` | string | `'Q'` | Error correction (L/M/Q/H) |

## 🚢 Deployment

### Vercel

```bash
npm i -g vercel
vercel
```

### Netlify

```bash
npm run build
# Upload 'dist' folder to Netlify
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
RUN npm install -g serve
CMD ["serve", "-s", "dist", "-l", "3000"]
```

### Environment Variables

Create a `.env` file for any environment-specific configuration:

```env
VITE_APP_NAME=QR-it
VITE_API_URL=https://api.example.com
```

## 🧪 Testing

```bash
# Run linting
npm run lint

# Type checking (if using TypeScript)
npm run typecheck
```

## 📝 API Reference

### useQR Hook

```javascript
const {
  qrConfig,           // Current QR configuration
  updateConfig,       // Update single config property
  updateConfigBatch,  // Update multiple properties
  resetConfig,        // Reset to defaults
  applyPreset,        // Apply a preset
  savedDesigns,       // Array of saved designs
  saveDesign,         // Save current design
  loadDesign,         // Load a saved design
  deleteDesign,       // Delete a saved design
  getShareableLink,   // Get shareable URL
} = useQR();
```

### QR Service Functions

```javascript
import { 
  createQRCode,       // Create QR instance
  downloadAsPNG,      // Download as PNG
  downloadAsSVG,      // Download as SVG
  validateQRData,     // Validate input data
  assessScannability, // Check scan quality
} from '@/services/qrService';
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit changes: `git commit -am 'Add my feature'`
4. Push to branch: `git push origin feature/my-feature`
5. Submit a Pull Request

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🙏 Acknowledgments

- [qr-code-styling](https://github.com/ArtCodeStudio/qr-code-styling) - Beautiful QR code generation
- [Lucide Icons](https://lucide.dev/) - Beautiful icon set
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- [React Colorful](https://github.com/omgovich/react-colorful) - Color picker component

---

Made with ❤️ by the QR-it team
