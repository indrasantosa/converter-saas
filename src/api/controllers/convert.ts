import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { queue } from '../../services/queue';
import { saveInputFile, getFileExtension } from '../../utils/storage';
import { ImageConvertSchema, AudioConvertSchema, VideoConvertSchema } from '../../utils/validators';
import { ImageFormat, AudioFormat, VideoFormat } from '../../types';
import { convertImage, isValidImageFormat } from '../../services/imageConverter';
import { convertAudio, isValidAudioFormat } from '../../services/audioConverter';
import { convertVideo, isValidVideoFormat } from '../../services/videoConverter';

export async function convertImageHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const parsed = ImageConvertSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Bad Request',
        message: parsed.error.errors.map(e => e.message).join(', '),
        statusCode: 400,
      });
      return;
    }

    const { input, outputFormat, quality, resolution } = parsed.data;

    // Save input file
    const inputData = input.data || input.url || '';
    const inputPath = saveInputFile(inputData, outputFormat);

    // Add job to queue
    const job = await queue.addJob('image', outputFormat, outputFormat, inputPath);

    // Start processing if not already running
    queue.startProcessing(processImageJob);

    res.status(202).json({
      jobId: job.id,
      status: job.status,
    });
  } catch (error) {
    console.error('Image conversion error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error instanceof Error ? error.message : 'Unknown error',
      statusCode: 500,
    });
  }
}

export async function convertAudioHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const parsed = AudioConvertSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Bad Request',
        message: parsed.error.errors.map(e => e.message).join(', '),
        statusCode: 400,
      });
      return;
    }

    const { input, outputFormat, bitrate, sampleRate } = parsed.data;

    // Save input file
    const inputData = input.data || input.url || '';
    const inputPath = saveInputFile(inputData, outputFormat);

    // Add job to queue
    const job = await queue.addJob('audio', outputFormat, outputFormat, inputPath);

    // Start processing if not already running
    queue.startProcessing(processAudioJob);

    res.status(202).json({
      jobId: job.id,
      status: job.status,
    });
  } catch (error) {
    console.error('Audio conversion error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error instanceof Error ? error.message : 'Unknown error',
      statusCode: 500,
    });
  }
}

export async function convertVideoHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const parsed = VideoConvertSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Bad Request',
        message: parsed.error.errors.map(e => e.message).join(', '),
        statusCode: 400,
      });
      return;
    }

    const { input, outputFormat, resolution, framerate, bitrate } = parsed.data;

    // Save input file
    const inputData = input.data || input.url || '';
    const inputPath = saveInputFile(inputData, outputFormat);

    // Add job to queue
    const job = await queue.addJob('video', outputFormat, outputFormat, inputPath);

    // Start processing if not already running
    queue.startProcessing(processVideoJob);

    res.status(202).json({
      jobId: job.id,
      status: job.status,
    });
  } catch (error) {
    console.error('Video conversion error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: error instanceof Error ? error.message : 'Unknown error',
      statusCode: 500,
    });
  }
}

async function processImageJob(job: any): Promise<void> {
  if (!job.inputPath) throw new Error('No input path');
  const outputPath = await convertImage(job.inputPath, job.outputFormat as ImageFormat, {
    quality: 90,
    resolution: 'original',
  });
  queue.updateJob(job.id, { outputPath });
}

async function processAudioJob(job: any): Promise<void> {
  if (!job.inputPath) throw new Error('No input path');
  const outputPath = await convertAudio(job.inputPath, job.outputFormat as AudioFormat);
  queue.updateJob(job.id, { outputPath });
}

async function processVideoJob(job: any): Promise<void> {
  if (!job.inputPath) throw new Error('No input path');
  const outputPath = await convertVideo(job.inputPath, job.outputFormat as VideoFormat);
  queue.updateJob(job.id, { outputPath });
}
