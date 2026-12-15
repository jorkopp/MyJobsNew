// The Google button on the sign in and create account pages.
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

/** Signs in, or creates an account if the person is new. */
export default function GoogleButton({ label }) {
  const { loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function onClick() {
    setError('')
    setBusy(true)
    try {
      const { isNew } = await loginWithGoogle()
      navigate(isNew ? '/welcome' : location.state?.from || '/', { replace: true })
    } catch (err) {
      setError(err.message || 'Google sign in failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mj-google">
      <button type="button" className="mj-btn mj-btn-ghost" onClick={onClick} disabled={busy}>
        {busy ? 'Connecting to Google…' : label}
      </button>
      {error ? <p className="mj-error">{error}</p> : null}
      <p className="mj-or">or</p>
    </div>
  )
}
