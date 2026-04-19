import { v4 as uuidv4 } from 'uuid';
import { Job, JobStatus } from '../types';

class Queue {
  private jobs: Map<string, Job> = new Map();
  private processing = false;
  private processInterval: NodeJS.Timeout | null = null;

  async addJob(type: 'image' | 'audio' | 'video', inputFormat: string, outputFormat: string, inputPath?: string): Promise<Job> {
    const job: Job = {
      id: uuidv4(),
      type,
      inputFormat,
      outputFormat,
      status: 'queued',
      inputPath,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.jobs.set(job.id, job);
    return job;
  }

  getJob(id: string): Job | undefined {
    return this.jobs.get(id);
  }

  updateJob(id: string, updates: Partial<Job>): Job | undefined {
    const job = this.jobs.get(id);
    if (!job) return undefined;
    const updated = { ...job, ...updates, updatedAt: new Date() };
    this.jobs.set(id, updated);
    return updated;
  }

  getJobs(limit = 100): Job[] {
    return Array.from(this.jobs.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  startProcessing(processor: (job: Job) => Promise<void>): void {
    if (this.processing) return;
    this.processing = true;
    this.processInterval = setInterval(async () => {
      const queuedJobs = Array.from(this.jobs.values()).filter(j => j.status === 'queued');
      for (const job of queuedJobs.slice(0, 5)) {
        this.updateJob(job.id, { status: 'processing' });
        try {
          await processor(job);
          this.updateJob(job.id, { status: 'completed' });
        } catch (error) {
          this.updateJob(job.id, {
            status: 'failed',
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }
    }, 1000);
  }

  stopProcessing(): void {
    if (this.processInterval) {
      clearInterval(this.processInterval);
      this.processInterval = null;
    }
    this.processing = false;
  }
}

export const queue = new Queue();
