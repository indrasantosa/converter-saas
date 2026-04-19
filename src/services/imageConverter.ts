import sharp from 'sharp';
import * as fs from 'fs';
import { ImageFormat } from '../types';
import { saveOutputFile } from '../utils/storage';

interface ConvertOptions {
  quality?: number;
  resolution?: 'original' | '50%' | '25%';
}

const FORMAT_EXTENSIONS: Record<ImageFormat, string> = {
  png: 'png',
  jpg: 'jpg',
  webp: 'webp',
  gif: 'gif',
  bmp: 'bmp',
};

export async function convertImage(
  inputPath: string,
  outputFormat: ImageFormat,
  options: ConvertOptions = {}
): Promise<string> {
  const { quality = 90, resolution = 'original' } = options;

  let pipeline = sharp(inputPath);

  // Apply resolution scaling
  if (resolution !== 'original') {
    const metadata = await pipeline.metadata();
    const width = metadata.width || 100;
    const height = metadata.height || 100;

    if (resolution === '50%') {
      pipeline = pipeline.resize(Math.round(width * 0.5), Math.round(height * 0.5));
    } else if (resolution === '25%') {
      pipeline = pipeline.resize(Math.round(width * 0.25), Math.round(height * 0.25));
    }
  }

  // Apply format-specific options
  const extension = FORMAT_EXTENSIONS[outputFormat];
  let outputBuffer: Buffer;

  switch (outputFormat) {
    case 'jpg':
      outputBuffer = await pipeline.jpeg({ quality }).toBuffer();
      break;
    case 'png':
      outputBuffer = await pipeline.png({ compressionLevel: Math.round((100 - quality) / 10) }).toBuffer();
      break;
    case 'webp':
      outputBuffer = await pipeline.webp({ quality }).toBuffer();
      break;
    case 'gif':
      outputBuffer = await pipeline.gif().toBuffer();
      break;
    case 'bmp':
      // BMP not supported by sharp natively, using toBuffer as fallback
      outputBuffer = await pipeline.toBuffer();
      break;
    default:
      outputBuffer = await pipeline.toBuffer();
  }

  const outputPath = saveOutputFile(outputBuffer, extension);
  return outputPath;
}

export function getImageMetadata(inputPath: string): Promise<sharp.Metadata> {
  return sharp(inputPath).metadata();
}

export function isValidImageFormat(format: string): format is ImageFormat {
  return ['png', 'jpg', 'webp', 'gif', 'bmp'].includes(format);
}
