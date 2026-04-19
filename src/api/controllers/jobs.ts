import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { queue } from '../../services/queue';
import { Job } from '../../types';

export async function getJobHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { jobId } = req.params;

  const job = queue.getJob(jobId);

  if (!job) {
    res.status(404).json({
      error: 'Not Found',
      message: `Job ${jobId} not found`,
      statusCode: 404,
    });
    return;
  }

  const response: any = {
    jobId: job.id,
    status: job.status,
    type: job.type,
    inputFormat: job.inputFormat,
    outputFormat: job.outputFormat,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  };

  if (job.status === 'completed' && job.outputPath) {
    response.outputUrl = `/storage/output/${job.id}.${job.outputFormat}`;
  }

  if (job.status === 'failed' && job.error) {
    response.error = job.error;
  }

  res.json(response);
}

export async function listJobsHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  const limit = Math.min(parseInt(req.query.limit as string) || 100, 100);
  const jobs = queue.getJobs(limit);

  const response = jobs.map(job => ({
    jobId: job.id,
    status: job.status,
    type: job.type,
    inputFormat: job.inputFormat,
    outputFormat: job.outputFormat,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  }));

  res.json({ jobs: response, total: response.length });
}
