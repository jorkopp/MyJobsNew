// The light and dark mode setting.
import { useState } from 'react'
import { http } from '../api/http'
import { THEMES } from '../constants/profileOptions'
import { useAuth } from '../hooks/useAuth'

/** Saves as soon as you pick one, so it isn't part of the profile form. */
export default function ThemeField() {
  const { user, setUser } = useAuth()
  const [error, setError] = useState('')
  const theme = user.profile?.theme || 'system'

  function show(value) {
    setUser((u) => ({ ...u, profile: { ...u.profile, theme: value } }))
  }

  async function choose(value) {
    setError('')
    show(value)
    try {
      await http.patch('/profile', { theme: value })
    } catch (err) {
      show(theme)
      setError(err.message || 'Could not save')
    }
  }

  return (
    <fieldset className="mj-fieldset">
      <legend>Appearance</legend>
      <div className="mj-inline">
        {THEMES.map((t) => (
          <label key={t.value} className="mj-radio">
            <input
              type="radio"
              name="theme"
              checked={theme === t.value}
              onChange={() => choose(t.value)}
            />
            {t.label}
          </label>
        ))}
      </div>
      {error ? <p className="mj-error">{error}</p> : null}
    </fieldset>
  )
}
