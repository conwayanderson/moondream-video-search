# Video Search with Moondream

AI-powered video search that automatically generates captions using the Moondream vision model, allowing you to search through video content semantically.

Note that this is a very simple starter project. You'll want to implement more robust fuzzy search, storing of the videos, storing of results, etc for a production application.

## Quick Start

### 1. Install ffmpeg

**macOS:**
```bash
brew install ffmpeg
```

**Ubuntu/Debian:**
```bash
sudo apt install ffmpeg
```

**Windows:**
```bash
choco install ffmpeg
```

### 2. Get Your API Key

1. Visit [https://moondream.ai/console](https://moondream.ai/console)
2. Sign up or log in
3. Create an API key
4. Copy the key

### 3. Configure Environment

```bash
# Copy the template
cp .env.example .env.local

# Edit .env.local and add your API key
NEXT_PUBLIC_MOONDREAM_API_KEY=your_actual_api_key_here
```

### 4. Install and Run

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev
```

Visit [http://localhost:3000](http://localhost:3000)

### 5. Use It

1. Drag and drop a video file (MP4, MOV, AVI, HEVC)
2. Wait for automatic processing and caption generation
3. Search your video using natural language
4. Click results to jump to that moment

## Features

- 🎥 Automatic video conversion to browser-compatible H.264 format
- 🖼️ Frame extraction at precise 1-second intervals
- 🤖 AI-generated captions for every frame using Moondream
- 🔍 Semantic search through video content
- 🎯 Jump to specific moments from search results
- 🎨 Modern glassmorphism UI design
- ⚡ Real-time processing feedback

## How It Works

1. **Upload**: Video uploaded through drag-and-drop interface
2. **Conversion**: Server converts video to H.264 MP4 using ffmpeg
3. **Frame Extraction**: Extracts frames at exact 1-second intervals (up to 20 frames)
4. **AI Captioning**: Each frame sent to Moondream API with prompt "Describe what you see in this scene"
5. **Search**: Generated captions are searchable with keyword matching
6. **Playback**: Jump to any moment based on search results

## Project Structure

```
moondream-video-search/
├── app/
│   ├── api/video/process/route.ts  # Video processing API
│   ├── page.tsx                    # Main page
│   └── layout.tsx                  # Root layout
├── components/
│   ├── video-analyzer/             # Video components
│   └── ui/                         # UI components
├── lib/utils.ts
├── public/md_logo.svg
├── .env.example
└── package.json
```

## Configuration

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NEXT_PUBLIC_MOONDREAM_API_KEY` | Yes | - | Your Moondream API key |
| `NEXT_PUBLIC_INFERENCE_URL` | No | `https://api.moondream.ai/v1` | API endpoint |

### Processing Limits

- **Max frames**: 20 (1 per second, so ~20 seconds of video)
- **Supported formats**: MP4, MOV, AVI, HEVC, and other ffmpeg-compatible formats

To change the frame limit, edit `app/api/video/process/route.ts`:

```typescript
const totalFrames = Math.min(Math.floor(duration), 20); // Change 20 to your desired limit
```

## Customization

### Change Caption Prompt

Edit `components/video-analyzer/video-analyzer.tsx`:

```typescript
body: JSON.stringify({
  image_url: frame.base64,
  question: 'Describe what you see in this scene', // ← Change this
}),
```

### Modify UI Styling

- **Search bar**: `components/video-analyzer/search-tab.tsx`
- **Video player**: `components/video-analyzer/video-player.tsx`
- **Upload interface**: `components/video-analyzer/video-upload.tsx`
- **Global theme**: `app/globals.css`

## Troubleshooting

### "Failed to process video"
- **Cause**: ffmpeg not installed
- **Fix**: Install ffmpeg (see Quick Start step 1)

### "API key not set"
- **Cause**: Missing environment variable
- **Fix**: Create `.env.local` with your API key, restart server

### "Failed to generate captions"
- **Causes**: Invalid API key, network issues, rate limits
- **Fix**: 
  - Verify API key is correct
  - Check internet connection
  - Check browser console for errors
  - Verify Moondream account has credits

### Video won't play
- **Cause**: Browser codec incompatibility
- **Fix**: Ensure ffmpeg is installed and conversion completed successfully

### Search not working
- **Cause**: Captions weren't generated
- **Fix**: Check browser console for errors during caption generation

## Deployment

### Vercel (Recommended)

1. Push code to Git repository
2. Import project in [Vercel](https://vercel.com)
3. Add environment variable: `NEXT_PUBLIC_MOONDREAM_API_KEY`
4. Deploy

⚠️ **Note**: Vercel Hobby has 10-second serverless timeout. For longer videos:
- Use Vercel Pro (60-second timeout)
- Deploy to VPS with Node.js
- Implement client-side chunking

### Other Platforms

Works on any Node.js hosting:
- AWS Amplify
- Netlify
- Railway
- Render
- Self-hosted (VPS, Docker)

Ensure ffmpeg is available on the platform.

## Technology Stack

- **Frontend**: Next.js 15 + React 19
- **Styling**: Tailwind CSS v4 with glassmorphism
- **UI Components**: Radix UI
- **Video Processing**: ffmpeg
- **AI Vision**: Moondream API
- **TypeScript**: Full type safety

## Development Scripts

```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run linter
```

## License

Provided as-is for demonstration purposes. Modify and use in your own projects.

## Support

- **Moondream API**: [https://moondream.ai](https://moondream.ai)
- **Issues**: See troubleshooting section above
