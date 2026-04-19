# Converter SaaS Platform

A multi-tenant SaaS platform for converting images, audio, and video files between formats.

## Features

- **Image Conversion**: PNG, JPG, WEBP, GIF, BMP
- **Audio Conversion**: MP3, WAV, OGG, FLAC, AAC
- **Video Conversion**: MP4, WEBM, MOV, AVI, MKV
- **Async Processing**: Jobs are queued and processed in the background
- **Rate Limiting**: 100 requests per minute per API key
- **API Key Authentication**

## Quick Start

### Using Docker

```bash
docker-compose up -d
```

### Manual Setup

```bash
npm install
npm run build
npm start
```

## API Endpoints

### Health Check

```bash
GET /api/v1/health
```

### Image Conversion

```bash
POST /api/v1/convert/image
Headers: X-API-Key: your-api-key
Body: {
  "input": { "url": "https://example.com/image.png" },
  "outputFormat": "jpg",
  "quality": 90
}
```

### Audio Conversion

```bash
POST /api/v1/convert/audio
Headers: X-API-Key: your-api-key
Body: {
  "input": { "url": "https://example.com/audio.mp3" },
  "outputFormat": "wav",
  "bitrate": "192k",
  "sampleRate": "44100"
}
```

### Video Conversion

```bash
POST /api/v1/convert/video
Headers: X-API-Key: your-api-key
Body: {
  "input": { "url": "https://example.com/video.mp4" },
  "outputFormat": "webm",
  "resolution": "720p",
  "framerate": "30",
  "bitrate": "2M"
}
```

### Check Job Status

```bash
GET /api/v1/jobs/:jobId
Headers: X-API-Key: your-api-key
```

## Configuration

| Environment Variable | Default | Description |
|---------------------|---------|-------------|
| PORT | 3000 | Server port |
| STORAGE_PATH | ./storage | File storage directory |
| API_KEYS | dev-api-key,test-api-key | Comma-separated API keys |

## Development

```bash
npm run dev    # Run with ts-node
npm test       # Run tests
```

## Architecture

```
src/
├── index.ts              # Entry point
├── api/
│   ├── routes.ts         # Express routes
│   ├── middleware/       # Auth & rate limiting
│   └── controllers/      # Request handlers
├── services/
│   ├── imageConverter.ts # Sharp-based image processing
│   ├── audioConverter.ts # FFmpeg-based audio processing
│   ├── videoConverter.ts # FFmpeg-based video processing
│   └── queue.ts          # In-memory job queue
├── utils/
│   ├── storage.ts        # File storage utilities
│   └── validators.ts    # Zod schemas
└── types/
    └── index.ts          # TypeScript types
```

## License

MIT
