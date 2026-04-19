import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_PATH = process.env.STORAGE_PATH || './storage';
const INPUT_PATH = path.join(STORAGE_PATH, 'input');
const OUTPUT_PATH = path.join(STORAGE_PATH, 'output');

export function ensureStorageDirs(): void {
  [INPUT_PATH, OUTPUT_PATH].forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
}

export function saveInputFile(data: string, extension: string): string {
  const filename = `${uuidv4()}.${extension}`;
  const filepath = path.join(INPUT_PATH, filename);

  // Handle base64 data
  const base64Data = data.replace(/^data:[^;]+;base64,/, '');
  const buffer = Buffer.from(base64Data, 'base64');

  fs.writeFileSync(filepath, buffer);
  return filepath;
}

export function saveOutputFile(buffer: Buffer, extension: string): string {
  const filename = `${uuidv4()}.${extension}`;
  const filepath = path.join(OUTPUT_PATH, filename);
  fs.writeFileSync(filepath, buffer);
  return filepath;
}

export function getOutputUrl(jobId: string, extension: string): string {
  return `/storage/output/${jobId}.${extension}`;
}

export function getFileExtension(filename: string): string {
  return path.extname(filename).toLowerCase().replace('.', '');
}

export function deleteFile(filepath: string): void {
  if (fs.existsSync(filepath)) {
    fs.unlinkSync(filepath);
  }
}

export { INPUT_PATH, OUTPUT_PATH };
