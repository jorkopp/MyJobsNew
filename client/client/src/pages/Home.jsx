// The signed-in home page with its three tabs.
import { useCallback, useEffect, useState } from 'react'
import { http } from '../api/http'
import { uploadResume } from '../api/resume'
import Applications from '../components/Applications'
import JobMatches from '../components/JobMatches'
import { ResumeButton } from '../components/ProfileFields'
import SkillsToLearn from '../components/SkillsToLearn'
import { useAuth } from '../hooks/useAuth'
import { useSessionBootstrap } from '../hooks/useSessionBootstrap'
import { readCache, writeCache } from '../lib/pageCache'
import { getPreferences } from '../lib/preferences'
import './Pages.css'

export default function Home() {
  const { user, setUser } = useAuth()
  const hasResume = !!user.profile?.resumeText
  // changing the resume or preferences changes the key, so old matches aren't shown
  const jobsKey = JSON.stringify([user.id, user.profile?.resumeText, getPreferences(user.profile)])

  const [saved] = useState(() => readCache('home', user.id))
  const [tab, setTab] = useState(saved?.tab ?? 'jobs')
  const [grouped, setGrouped] = useState(saved?.grouped ?? {})
  const [jobs, setJobs] = useState(() => readCache('jobs', jobsKey) ?? null)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  const loadApplications = useCallback(async () => {
    try {
      const { data } = await http.get('/applications')
      setGrouped(data.grouped)
    } catch (err) {
      setError(err.message || 'Could not load your applications')
    }
  }, [])
  useSessionBootstrap(loadApplications)

  const loadJobs = useCallback(async () => {
    setError('')
    setBusy('Finding jobs that fit you…')
    try {
      const { data } = await http.post('/resume/match', { limit: 25 })
      setJobs(data.matches)
    } catch (err) {
      setError(err.message || 'Could not load your matches')
    } finally {
      setBusy('')
    }
  }, [])

  const firstLoad = useCallback(() => {
    if (hasResume && !jobs) loadJobs()
    // only when the page opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useSessionBootstrap(firstLoad)

  useEffect(() => {
    writeCache('home', user.id, { tab, grouped })
  }, [user.id, tab, grouped])

  useEffect(() => {
    if (jobs && !busy) writeCache('jobs', jobsKey, jobs)
  }, [jobsKey, jobs, busy])

  async function onUpload(file) {
    setError('')
    setBusy('Reading your resume…')
    try {
      const resumeText = await uploadResume(file)
      setUser((u) => ({ ...u, profile: { ...u.profile, resumeText } }))
    } catch (err) {
      setError(err.message || 'Upload failed')
      setBusy('')
      return
    }
    await loadJobs()
  }

  const applications = Object.values(grouped).flat()
  const savedStatuses = Object.fromEntries(applications.map((a) => [a.externalJobId, a.status]))
  const tabs = [
    { id: 'jobs', label: 'Find Jobs' },
    { id: 'skills', label: 'Skills Needed' },
    { id: 'applications', label: 'My Jobs' },
  ]

  return (
    <div>
      <h1 className="mj-sr-only">Home</h1>
      <div className="mj-tabs" role="tablist">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls="home-panel"
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="home-panel" aria-labelledby={`tab-${tab}`}>
        {error ? <p className="mj-error">{error}</p> : null}
        {tab === 'applications' ? (
          <Applications grouped={grouped} onChange={loadApplications} />
        ) : (
          <>
            {busy ? <p className="mj-muted">{busy}</p> : null}
            {!hasResume ? (
              <div className="mj-callout">
                <p>
                  Upload your resume to see the jobs that fit you best and which skills you’re
                  missing.
                </p>
                <ResumeButton label="Upload resume" busy={!!busy} onFile={onUpload} primary />
              </div>
            ) : null}
            {hasResume && jobs && tab === 'jobs' ? (
              <JobMatches jobs={jobs} savedStatuses={savedStatuses} onSaved={loadApplications} />
            ) : null}
            {hasResume && jobs && tab === 'skills' ? <SkillsToLearn jobs={jobs} /> : null}
          </>
        )}
      </div>
    </div>
  )
}
