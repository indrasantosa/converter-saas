import * as fs from 'fs';
import { AudioFormat } from '../types';
import { saveOutputFile } from '../utils/storage';

interface ConvertOptions {
  bitrate?: '128k' | '192k' | '256k' | '320k';
  sampleRate?: '44100' | '48000';
}

// Note: Full audio conversion requires FFmpeg. This MVP provides the architecture.
// In production, integrate fluent-ffmpeg or similar.
export async function convertAudio(
  inputPath: string,
  outputFormat: AudioFormat,
  options: ConvertOptions = {}
): Promise<string> {
  const { bitrate = '192k', sampleRate = '44100' } = options;

  // Read input file
  const inputBuffer = fs.readFileSync(inputPath);

  // For MVP: Just copy the file with a new extension
  // Real implementation would use FFmpeg for actual transcoding
  // FFmpeg command would be: ffmpeg -i input.mp3 -b:a 192k -ar 44100 output.wav
  const extension = getExtension(outputFormat);
  const outputPath = saveOutputFile(inputBuffer, extension);

  // In production, this would be:
  // return new Promise((resolve, reject) => {
  //   ffmpeg(inputPath)
  //     .audioBitrate(bitrate)
  //     .audioFrequency(parseInt(sampleRate))
  //     .toFormat(extension)
  //     .save(outputPath)
  //     .on('end', () => resolve(outputPath))
  //     .on('error', reject);
  // });

  return outputPath;
}

export function getAudioMetadata(inputPath: string): Promise<{ duration?: number; format?: string }> {
  // In production, use ffprobe via fluent-ffmpeg
  return Promise.resolve({ format: 'mp3' });
}

export function isValidAudioFormat(format: string): format is AudioFormat {
  return ['mp3', 'wav', 'ogg', 'flac', 'aac'].includes(format);
}

function getExtension(format: AudioFormat): string {
  const extensions: Record<AudioFormat, string> = {
    mp3: 'mp3',
    wav: 'wav',
    ogg: 'ogg',
    flac: 'flac',
    aac: 'aac',
  };
  return extensions[format];
}
