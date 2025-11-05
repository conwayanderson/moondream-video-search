# Moondream Video Search - Package Contents

This folder contains a complete, standalone Next.js application for AI-powered video search using the Moondream API.

## What's Included

### ✅ Complete Application
- **Frontend**: Next.js 15 + React 19
- **API Routes**: Video processing with ffmpeg
- **UI Components**: Full video player, search, and upload interface
- **Styling**: Tailwind CSS v4 with glassmorphism design
- **TypeScript**: Fully typed throughout

### ✅ Documentation
- **README.md**: Complete documentation (installation, usage, deployment, troubleshooting)
- **QUICKSTART.md**: 5-minute setup guide
- **CONTENTS.md**: This file

### ✅ Configuration Files
- **package.json**: All necessary dependencies
- **tsconfig.json**: TypeScript configuration
- **next.config.ts**: Next.js configuration
- **postcss.config.mjs**: Tailwind CSS configuration
- **.env.example**: Environment variable template
- **.gitignore**: Git ignore rules

### ✅ Application Structure

```
moondream-video-search/
├── app/                         # Next.js App Router
│   ├── api/video/process/      # Video processing API endpoint
│   ├── page.tsx                # Main application page
│   ├── layout.tsx              # Root layout
│   └── globals.css             # Global styles
│
├── components/
│   ├── video-analyzer/         # Core video analysis components
│   │   ├── video-analyzer.tsx  # Main orchestrator (with API key auth)
│   │   ├── video-player.tsx    # Video player with glassmorphism UI
│   │   ├── video-upload.tsx    # Drag-and-drop upload interface
│   │   ├── search-tab.tsx      # Search input with debouncing
│   │   ├── annotate-tab.tsx    # Annotation interface (future feature)
│   │   └── types.ts            # TypeScript definitions
│   │
│   └── ui/                     # Reusable UI components
│       ├── button.tsx
│       ├── slider.tsx
│       ├── scroll-area.tsx
│       └── tabs.tsx
│
├── lib/
│   └── utils.ts                # Utility functions (cn helper)
│
├── public/
│   └── md_logo.svg             # Moondream logo
│
└── [config files]              # All necessary config files
```

## Key Differences from Main App

### 🔑 API Key Authentication
The standalone version uses **API key authentication** for the Moondream API:

```typescript
// In components/video-analyzer/video-analyzer.tsx
const apiKey = process.env.NEXT_PUBLIC_MOONDREAM_API_KEY;

headers: {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${apiKey}`,
}
```

The main app may use a different authentication method (e.g., session-based, SST secrets).

### 📦 Minimal Dependencies
Only includes what's needed for video search:
- Core Next.js and React
- Radix UI components
- Tailwind CSS
- Lucide icons

No SST, database, billing, or other monorepo packages.

### 🎨 Same Beautiful UI
The UI is **identical** to the main app:
- Glassmorphism effects on all overlays
- Prominent search markers on the timeline
- Modern drag-and-drop upload interface
- Smooth animations and transitions
- Responsive design

## How to Use This Package

### Option 1: Extract and Deploy Separately
1. Copy this entire folder to a new location
2. Follow the QUICKSTART.md guide
3. Deploy to Vercel, Netlify, or any Node.js hosting

### Option 2: Keep as Reference
Keep this folder in your repo as a reference for:
- How to implement API key authentication
- Standalone deployment configuration
- Documentation for external developers

### Option 3: Share with Others
This folder can be shared as a complete package:
```bash
# Create a zip file
cd ..
zip -r moondream-video-search.zip moondream-video-search/

# Or create a tarball
tar -czf moondream-video-search.tar.gz moondream-video-search/
```

## Requirements

### System Requirements
- Node.js 20+
- ffmpeg installed and in PATH
- 500MB free disk space (for node_modules)

### API Requirements
- Moondream API key (get from https://moondream.ai/console)
- Internet connection for API calls

### Browser Compatibility
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Features

✅ **Automatic video conversion** to H.264 MP4  
✅ **Frame extraction** at precise 1-second intervals  
✅ **AI caption generation** using Moondream vision model  
✅ **Real-time search** through video content  
✅ **Jump to timestamp** from search results  
✅ **Glassmorphism UI** with modern design  
✅ **Drag-and-drop upload** with format support indicator  
✅ **Progress tracking** during video analysis  
✅ **Error handling** with user-friendly messages  

## Next Steps

1. Read **QUICKSTART.md** for 5-minute setup
2. Read **README.md** for full documentation
3. Run `pnpm install` and `pnpm dev` to start
4. Upload a video and test the search functionality

## Support

For questions about:
- **Setup/Installation**: See README.md troubleshooting section
- **Moondream API**: Visit https://moondream.ai
- **Deployment**: See README.md deployment section

## License

This standalone package can be used, modified, and distributed as needed. The Moondream API requires an API key which may have usage limits based on your account tier.

