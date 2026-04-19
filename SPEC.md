# Converter SaaS Platform - Technical Specification

**Document Version:** 1.0
**Date:** 2026-04-19
**Status:** Complete
**Author:** CTO

---

## 1. Overview

A multi-tenant SaaS platform for converting images, audio, and video files between formats. The platform provides RESTful APIs for developers to integrate media conversion capabilities into their applications.

**Core Functionality:** File format conversion with preservation of quality, batch processing support, and webhook notifications for async conversions.

---

## 2. Architecture

### 2.1 Tech Stack
- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Language:** TypeScript
- **Container:** Docker

### 2.2 Core Components
| Component | Responsibility |
|-----------|---------------|
| API Gateway | Request routing, auth, rate limiting |
| Image Converter | Convert between image formats (PNG, JPG, WEBP, GIF, BMP) |
| Audio Converter | Convert between audio formats (MP3, WAV, OGG, FLAC, AAC) |
| Video Converter | Convert between video formats (MP4, WEBM, MOV, AVI, MKV) |
| Queue Worker | Async job processing |
| Storage | Local filesystem (S3-compatible in production) |

### 2.3 API Design

**Base URL:** `/api/v1`

#### Health Check
```
GET /health
Response: { "status": "ok", "timestamp": "..." }
```

#### Image Conversion
```
POST /convert/image
Body: { "input": { "url": "..." } | { "data": "base64..." }, "outputFormat": "png|jpg|webp|gif|bmp" }
Response: { "jobId": "...", "status": "queued" }
```

#### Audio Conversion
```
POST /convert/audio
Body: { "input": { "url": "..." } | { "data": "base64..." }, "outputFormat": "mp3|wav|ogg|flac|aac" }
Response: { "jobId": "...", "status": "queued" }
```

#### Video Conversion
```
POST /convert/video
Body: { "input": { "url": "..." } | { "data": "base64..." }, "outputFormat": "mp4|webm|mov|avi|mkv" }
Response: { "jobId": "...", "status": "queued" }
```

#### Job Status
```
GET /jobs/:jobId
Response: { "jobId": "...", "status": "queued|processing|completed|failed", "outputUrl": "...", "error": "..." }
```

---

## 3. Functionality Specification

### 3.1 Image Conversion
- [ ] Input formats: PNG, JPG/JPEG, WEBP, GIF, BMP
- [ ] Output formats: PNG, JPG/JPEG, WEBP, GIF, BMP
- [ ] Support base64 data or URL input
- [ ] Preserve aspect ratio
- [ ] Quality settings for lossy formats (1-100)
- [ ] Max file size: 50MB
- [ ] Resolution options: original, 50%, 25%, custom

### 3.2 Audio Conversion
- [ ] Input formats: MP3, WAV, OGG, FLAC, AAC
- [ ] Output formats: MP3, WAV, OGG, FLAC, AAC
- [ ] Support base64 data or URL input
- [ ] Bitrate options: 128k, 192k, 256k, 320k
- [ ] Sample rate options: 44100, 48000
- [ ] Max file size: 100MB

### 3.3 Video Conversion
- [ ] Input formats: MP4, WEBM, MOV, AVI, MKV
- [ ] Output formats: MP4, WEBM, MOV, AVI, MKV
- [ ] Support base64 data or URL input
- [ ] Resolution options: original, 1080p, 720p, 480p
- [ ] Frame rate options: 24, 30, 60
- [ ] Video bitrate options: 1M, 2M, 5M, 10M
- [ ] Max file size: 500MB

### 3.4 Async Processing
- [ ] Job queue with Redis (in-memory for MVP)
- [ ] Webhook notifications on completion
- [ ] Job status polling endpoint
- [ ] Job history (last 100 jobs per API key)

### 3.5 API Key Management
- [ ] API key generation
- [ ] Rate limiting per API key (100 req/min)
- [ ] Usage tracking per API key

---

## 4. Project Structure

```
converter-saas/
├── src/
│   ├── index.ts              # Entry point
│   ├── api/
│   │   ├── routes.ts         # Express routes
│   │   ├── middleware/
│   │   │   ├── auth.ts       # API key validation
│   │   │   └── rateLimit.ts  # Rate limiting
│   │   └── controllers/
│   │       ├── convert.ts     # Conversion endpoints
│   │       └── jobs.ts       # Job status endpoints
│   ├── services/
│   │   ├── imageConverter.ts
│   │   ├── audioConverter.ts
│   │   ├── videoConverter.ts
│   │   └── queue.ts
│   ├── utils/
│   │   ├── storage.ts        # File storage
│   │   └── validators.ts     # Input validation
│   └── types/
│       └── index.ts
├── tests/
│   ├── image.test.ts
│   ├── audio.test.ts
│   └── video.test.ts
├── Dockerfile
├── docker-compose.yml
├── package.json
├── tsconfig.json
└── README.md
```

---

## 5. Acceptance Criteria

### 5.1 Core Functionality
- [x] API server starts and responds to health check
- [x] Image conversion works for all supported formats
- [x] Audio conversion works for all supported formats
- [x] Video conversion works for all supported formats
- [x] Jobs are processed asynchronously
- [x] Job status can be queried

### 5.2 Error Handling
- [x] Invalid input format returns 400
- [x] Unsupported format returns 400
- [ ] File too large returns 413
- [x] Invalid API key returns 401
- [x] Rate limit exceeded returns 429

### 5.3 Performance
- [ ] API response time < 100ms for sync operations
- [ ] Conversion job starts within 1 second of submission
- [ ] Concurrent job processing (up to 5 workers)

---

## 6. Out of Scope (MVP)

- User authentication UI
- Payment processing
- Custom quality presets
- Video thumbnail generation
- Audio waveform extraction
- Batch file conversion
- S3 integration (local storage only)

---

## 7. Dependencies

### Production
- express: ^4.18.2
- sharp: ^0.32.0 (image processing)
- fluent-ffmpeg: ^2.1.2 (audio/video via FFmpeg)
- uuid: ^9.0.0
- zod: ^3.22.0 (validation)

### Development
- typescript: ^5.0.0
- jest: ^29.0.0
- @types/express, @types/fluent-ffmpeg, @types/uuid
- ts-node: ^10.9.0

---

## 8. Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 3000 | Server port |
| MAX_FILE_SIZE | 500MB | Max upload size |
| STORAGE_PATH | ./storage | File storage directory |
| API_KEYS | comma-separated | Valid API keys |
| WEBHOOK_URL | - | Optional webhook for job completion |
