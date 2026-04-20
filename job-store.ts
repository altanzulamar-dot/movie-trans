import type { ProcessingJob } from './types'

// In-memory job storage (will reset on server restart)
const jobs = new Map<string, ProcessingJob>()

export function getJob(id: string): ProcessingJob | undefined {
  return jobs.get(id)
}

export function setJob(job: ProcessingJob): void {
  jobs.set(job.id, job)
}

export function updateJob(id: string, updates: Partial<ProcessingJob>): ProcessingJob | undefined {
  const job = jobs.get(id)
  if (!job) return undefined
  
  const updatedJob = { ...job, ...updates }
  jobs.set(id, updatedJob)
  return updatedJob
}

export function getAllJobs(): ProcessingJob[] {
  return Array.from(jobs.values()).sort((a, b) => b.createdAt - a.createdAt)
}
