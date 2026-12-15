// Saves a job to My Jobs.
import { http } from './http'

export async function saveJob(job) {
  await http.post('/applications', {
    externalJobId: job.id,
    source: job.source,
    title: job.title,
    company: job.company,
    jobUrl: job.url,
    category: job.category,
  })
}
