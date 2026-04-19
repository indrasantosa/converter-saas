export type ImageFormat = 'png' | 'jpg' | 'webp' | 'gif' | 'bmp';
export type AudioFormat = 'mp3' | 'wav' | 'ogg' | 'flac' | 'aac';
export type VideoFormat = 'mp4' | 'webm' | 'mov' | 'avi' | 'mkv';

export type JobStatus = 'queued' | 'processing' | 'completed' | 'failed';

export interface Job {
  id: string;
  type: 'image' | 'audio' | 'video';
  inputFormat: string;
  outputFormat: string;
  status: JobStatus;
  inputPath?: string;
  outputPath?: string;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ConvertRequest {
  input: {
    url?: string;
    data?: string; // base64
  };
  outputFormat: string;
  quality?: number;
  resolution?: string;
  bitrate?: string;
  sampleRate?: number;
}

export interface JobResponse {
  jobId: string;
  status: JobStatus;
  outputUrl?: string;
  error?: string;
}

export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
}
