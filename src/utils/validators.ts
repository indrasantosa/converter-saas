import { z } from 'zod';
import { ImageFormat, AudioFormat, VideoFormat } from '../types';

export const ImageFormatSchema = z.enum(['png', 'jpg', 'webp', 'gif', 'bmp']);
export const AudioFormatSchema = z.enum(['mp3', 'wav', 'ogg', 'flac', 'aac']);
export const VideoFormatSchema = z.enum(['mp4', 'webm', 'mov', 'avi', 'mkv']);

export const ImageConvertSchema = z.object({
  input: z.object({
    url: z.string().url().optional(),
    data: z.string().optional(),
  }).refine(data => data.url || data.data, {
    message: 'Either url or data must be provided',
  }),
  outputFormat: ImageFormatSchema,
  quality: z.number().min(1).max(100).optional().default(90),
  resolution: z.enum(['original', '50%', '25%']).optional().default('original'),
});

export const AudioConvertSchema = z.object({
  input: z.object({
    url: z.string().url().optional(),
    data: z.string().optional(),
  }).refine(data => data.url || data.data, {
    message: 'Either url or data must be provided',
  }),
  outputFormat: AudioFormatSchema,
  bitrate: z.enum(['128k', '192k', '256k', '320k']).optional().default('192k'),
  sampleRate: z.enum(['44100', '48000']).optional().default('44100'),
});

export const VideoConvertSchema = z.object({
  input: z.object({
    url: z.string().url().optional(),
    data: z.string().optional(),
  }).refine(data => data.url || data.data, {
    message: 'Either url or data must be provided',
  }),
  outputFormat: VideoFormatSchema,
  resolution: z.enum(['original', '1080p', '720p', '480p']).optional().default('original'),
  framerate: z.enum(['24', '30', '60']).optional().default('30'),
  bitrate: z.enum(['1M', '2M', '5M', '10M']).optional().default('2M'),
});

export const MAX_FILE_SIZES = {
  image: 50 * 1024 * 1024, // 50MB
  audio: 100 * 1024 * 1024, // 100MB
  video: 500 * 1024 * 1024, // 500MB
};

export function validateBase64(data: string): boolean {
  const base64Regex = /^data:[^;]+;base64,/;
  const base64Content = data.replace(base64Regex, '');
  try {
    const buffer = Buffer.from(base64Content, 'base64');
    return buffer.length > 0;
  } catch {
    return false;
  }
}
