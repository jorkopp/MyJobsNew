// Form sections shared by the profile and sign-up pages.
import {
  COUNTRIES,
  INDUSTRIES,
  RELOCATE_OPTIONS,
  WORK_TYPES,
} from '../constants/profileOptions'

function toggle(list, value) {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value]
}

export function ResumeButton({ label, busy, onFile, primary = false }) {
  return (
    <div className="mj-upload">
      <label className={`mj-btn ${primary ? 'mj-btn-primary' : 'mj-btn-ghost'}`}>
        {label}
        <input
          type="file"
          className="mj-sr-only"
          accept=".pdf,.docx,.txt"
          disabled={busy}
          onChange={(e) => {
            if (e.target.files[0]) onFile(e.target.files[0])
            e.target.value = ''
          }}
        />
      </label>
      <span className="mj-small">PDF, Word (.docx) or .txt, up to 4 MB</span>
    </div>
  )
}

export function WorkTypeField({ value, onChange }) {
  return (
    <fieldset className="mj-fieldset">
      <legend>Work Type</legend>
      <p className="mj-hint">Pick all that work for you, or leave blank to see every type.</p>
      <div className="mj-chips">
        {WORK_TYPES.map((w) => (
          <label key={w.value} className="mj-chip">
            <input
              type="checkbox"
              checked={value.includes(w.value)}
              onChange={() => onChange(toggle(value, w.value))}
            />
            {w.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function LocationField({ country, city, relocate, onChange }) {
  return (
    <fieldset className="mj-fieldset">
      <legend>Location</legend>
      <div className="mj-inline mj-place">
        <label className="mj-field mj-grow">
          <span>Country</span>
          <select value={country} onChange={(e) => onChange({ country: e.target.value })}>
            <option value="">Choose a country</option>
            {COUNTRIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label className="mj-field mj-grow">
          <span>City</span>
          <input
            value={city}
            maxLength={80}
            placeholder="e.g. Chicago"
            onChange={(e) => onChange({ city: e.target.value })}
          />
        </label>
      </div>
      <div role="radiogroup" aria-labelledby="relocate-question">
        <p id="relocate-question" className="mj-question">
          Are you willing to relocate?
        </p>
        <p className="mj-hint">We hide jobs that would need a bigger move than you choose here.</p>
        <div className="mj-inline">
          {RELOCATE_OPTIONS.map((r) => (
            <label key={r.value} className="mj-radio">
              <input
                type="radio"
                name="relocate"
                checked={relocate === r.value}
                onChange={() => onChange({ relocate: r.value })}
              />
              {r.label}
            </label>
          ))}
        </div>
      </div>
    </fieldset>
  )
}

export function IndustryField({ value, onChange }) {
  return (
    <fieldset className="mj-fieldset">
      <legend>Industry Preference</legend>
      <p className="mj-hint">Jobs in these industries get a higher match score.</p>
      <div className="mj-chips">
        {INDUSTRIES.map((name) => (
          <label key={name} className="mj-chip">
            <input
              type="checkbox"
              checked={value.includes(name)}
              onChange={() => onChange(toggle(value, name))}
            />
            {name}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
