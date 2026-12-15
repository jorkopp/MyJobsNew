// The profile page: resume, preferences and appearance.
import { useState } from 'react'
import { http } from '../api/http'
import { uploadResume } from '../api/resume'
import {
  IndustryField,
  LocationField,
  ResumeButton,
  WorkTypeField,
} from '../components/ProfileFields'
import ThemeField from '../components/ThemeField'
import { useAuth } from '../hooks/useAuth'
import { getPreferences } from '../lib/preferences'
import './Pages.css'

function ProfileEditor({ user }) {
  const { setUser } = useAuth()
  const [resumeText, setResumeText] = useState(user.profile?.resumeText || '')
  const [prefs, setPrefs] = useState(getPreferences(user.profile))
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const hasResume = !!user.profile?.resumeText

  function change(changes) {
    setMessage('')
    setPrefs((prev) => ({ ...prev, ...changes }))
  }

  async function onFile(file) {
    setMessage('')
    setError('')
    setBusy(true)
    try {
      const text = await uploadResume(file)
      setResumeText(text)
      setUser((u) => ({ ...u, profile: { ...u.profile, resumeText: text } }))
      setMessage('Resume updated.')
    } catch (err) {
      setError(err.message || 'Upload failed')
    } finally {
      setBusy(false)
    }
  }

  async function onSubmit(e) {
    e.preventDefault()
    setMessage('')
    setError('')
    setBusy(true)
    try {
      const { data } = await http.patch('/profile', { resumeText, ...prefs })
      setUser((u) => ({ ...u, profile: data.profile }))
      setMessage('Profile saved.')
    } catch (err) {
      setError(err.message || 'Save failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mj-panel mj-panel-wide">
      <h1>Your Profile</h1>
      <form className="mj-form" onSubmit={onSubmit}>
        <fieldset className="mj-fieldset">
          <legend>Resume</legend>
          <p className="mj-hint">
            {hasResume
              ? 'This is the text we read from your resume. Fix anything that looks wrong, then save.'
              : 'Upload your resume, or paste the text here.'}
          </p>
          <textarea
            rows={18}
            aria-label="Resume"
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
          />
          <ResumeButton
            label={hasResume ? 'Upload a new resume' : 'Upload resume'}
            busy={busy}
            onFile={onFile}
          />
        </fieldset>
        <WorkTypeField value={prefs.workTypes} onChange={(workTypes) => change({ workTypes })} />
        <LocationField {...prefs} onChange={change} />
        <IndustryField value={prefs.industries} onChange={(industries) => change({ industries })} />
        <ThemeField />

        {message ? <p className="mj-success">{message}</p> : null}
        {error ? <p className="mj-error">{error}</p> : null}

        <button type="submit" className="mj-btn mj-btn-primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save profile'}
        </button>
      </form>
    </div>
  )
}

export default function Profile() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="mj-panel mj-center">
        <p>Loading profile…</p>
      </div>
    )
  }
  if (!user) return null

  return <ProfileEditor key={user.id} user={user} />
}
