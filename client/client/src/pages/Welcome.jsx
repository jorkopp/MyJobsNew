// The steps new users go through after creating an account.
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { http } from '../api/http'
import { uploadResume } from '../api/resume'
import {
  IndustryField,
  LocationField,
  ResumeButton,
  WorkTypeField,
} from '../components/ProfileFields'
import { useAuth } from '../hooks/useAuth'
import { getPreferences } from '../lib/preferences'
import './Pages.css'

const STEPS = [
  'Add your resume',
  'How do you want to work?',
  'Where are you based?',
  'Which industries interest you?',
]

export default function Welcome() {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [prefs, setPrefs] = useState(getPreferences(user?.profile))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const hasResume = !!user?.profile?.resumeText
  const isLast = step === STEPS.length - 1

  function change(changes) {
    setPrefs((prev) => ({ ...prev, ...changes }))
  }

  async function onFile(file) {
    setError('')
    setBusy(true)
    try {
      const resumeText = await uploadResume(file)
      setUser((u) => ({ ...u, profile: { ...u.profile, resumeText } }))
      setStep(1)
    } catch (err) {
      setError(err.message || 'Upload failed')
    } finally {
      setBusy(false)
    }
  }

  async function next() {
    setError('')
    if (step === 0) return setStep(1)
    setBusy(true)
    try {
      const { data } = await http.patch('/profile', prefs)
      setUser((u) => ({ ...u, profile: data.profile }))
      if (isLast) navigate('/', { replace: true })
      else setStep(step + 1)
    } catch (err) {
      setError(err.message || 'Could not save')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mj-panel mj-panel-wide">
      <p className="mj-kicker">
        Step {step + 1} of {STEPS.length}
      </p>
      <h1 className="mj-steptitle">{STEPS[step]}</h1>
      <div className="mj-form">
        {step === 0 ? (
          <>
            <p>We’ll use it to find jobs that fit you and show which skills you’re missing.</p>
            <ResumeButton
              label={hasResume ? 'Upload a new resume' : 'Upload resume'}
              busy={busy}
              onFile={onFile}
              primary={!hasResume}
            />
          </>
        ) : null}
        {step === 1 ? (
          <WorkTypeField value={prefs.workTypes} onChange={(workTypes) => change({ workTypes })} />
        ) : null}
        {step === 2 ? <LocationField {...prefs} onChange={change} /> : null}
        {step === 3 ? (
          <IndustryField
            value={prefs.industries}
            onChange={(industries) => change({ industries })}
          />
        ) : null}

        {error ? <p className="mj-error">{error}</p> : null}
        <div className="mj-steps">
          {step > 0 ? (
            <button
              type="button"
              className="mj-btn mj-btn-ghost"
              disabled={busy}
              onClick={() => setStep(step - 1)}
            >
              Back
            </button>
          ) : null}
          <button
            type="button"
            className={`mj-btn ${step === 0 && !hasResume ? 'mj-btn-ghost' : 'mj-btn-primary'}`}
            disabled={busy}
            onClick={next}
          >
            {busy ? 'Saving…' : isLast ? 'Done' : step === 0 && !hasResume ? 'Skip for now' : 'Next'}
          </button>
        </div>
        <p className="mj-small">You can change all of this later in your profile.</p>
      </div>
    </div>
  )
}
