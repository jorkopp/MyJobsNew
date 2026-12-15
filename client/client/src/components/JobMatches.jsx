// The Find Jobs tab: jobs that fit the resume, best first.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { saveJob } from '../api/jobs'
import JobCard from './JobCard'
import JobCredits from './JobCredits'

const PAGE_SIZE = 10

export default function JobMatches({ jobs, savedStatuses, onSaved }) {
  const [showAll, setShowAll] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function onSave(job) {
    setError('')
    try {
      await saveJob(job)
      await onSaved()
      setMessage(`Saved “${job.title}” to My Jobs.`)
    } catch (err) {
      setError(err.message || 'Could not save job')
    }
  }

  if (!jobs.length) {
    return (
      <p className="mj-muted">
        No matches right now. Try changing your work type, location or relocation settings in{' '}
        <Link to="/profile">your profile</Link>.
      </p>
    )
  }

  return (
    <>
      <p className="mj-muted">
        We use AI to compare your resume with thousands of job posts and show the best fits first.
        Change your resume and preferences in <Link to="/profile">your profile</Link>.
      </p>
      {error ? <p className="mj-error">{error}</p> : null}
      {message ? <p className="mj-success">{message}</p> : null}

      <ul className="mj-joblist">
        {(showAll ? jobs : jobs.slice(0, PAGE_SIZE)).map((job) => (
          <JobCard key={job.id} job={job} savedStatus={savedStatuses[job.id]} onSave={onSave} />
        ))}
      </ul>
      {!showAll && jobs.length > PAGE_SIZE ? (
        <p className="mj-more">
          <button type="button" className="mj-btn mj-btn-ghost" onClick={() => setShowAll(true)}>
            Show {jobs.length - PAGE_SIZE} more
          </button>
        </p>
      ) : null}
      <p className="mj-small">
        <JobCredits />
      </p>
    </>
  )
}
