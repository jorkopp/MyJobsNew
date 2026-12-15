// The My Jobs tab: saved jobs grouped by status.
import { http } from '../api/http'
import { APPLICATION_STATUSES } from '../constants/profileOptions'

export default function Applications({ grouped, onChange }) {
  async function updateStatus(id, status) {
    await http.patch(`/applications/${id}`, { status })
    await onChange()
  }

  async function removeApp(id) {
    if (!confirm('Remove this job from My Jobs?')) return
    await http.delete(`/applications/${id}`)
    await onChange()
  }

  const groups = APPLICATION_STATUSES.filter((s) => grouped[s.value]?.length)
  if (!groups.length) {
    return <p className="mj-muted">You haven’t saved any jobs yet. Jobs you save will show up here.</p>
  }

  return groups.map(({ value, label }) => (
    <section key={value} className="mj-board">
      <h3>
        {label} ({grouped[value].length})
      </h3>
      <ul className="mj-applist">
        {grouped[value].map((a) => (
          <li key={a.id} className="mj-appcard">
            <div>
              <h4>{a.title}</h4>
              <p className="mj-muted">{a.company}</p>
            </div>
            <div className="mj-appactions">
              <label className="mj-selectwrap">
                <span className="mj-sr-only">Status</span>
                <select
                  value={a.status}
                  onChange={(e) => updateStatus(a.id, e.target.value)}
                  aria-label={`Status for ${a.title}`}
                >
                  {APPLICATION_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              {a.jobUrl ? (
                <a className="mj-btn mj-btn-ghost" href={a.jobUrl} target="_blank" rel="noopener">
                  Posting
                </a>
              ) : null}
              <button type="button" className="mj-btn mj-btn-danger" onClick={() => removeApp(a.id)}>
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  ))
}
