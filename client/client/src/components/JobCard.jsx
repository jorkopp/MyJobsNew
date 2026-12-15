// One job in the Find Jobs list.
import { JOB_SOURCES } from '../constants/jobSources'
import { APPLICATION_STATUSES, WORK_TYPES } from '../constants/profileOptions'

function matchLabel(percent) {
  if (percent >= 70) return 'Strong match'
  if (percent >= 45) return 'Good match'
  return 'Weak match'
}

function shortLocation(location) {
  const places = (location || '').split(', ')
  return places.length > 3 ? `${places.slice(0, 3).join(', ')} and more` : location
}

export default function JobCard({ job, savedStatus, onSave }) {
  const source = `From ${JOB_SOURCES[job.source]?.name}`

  const workType = WORK_TYPES.find((w) => w.value === job.work_type)?.label

  return (
    <li className="mj-jobcard">
      <div className="mj-jobtop">
        <div className="mj-jobtitle">
          <h2>{job.title}</h2>
          <p className="mj-muted">
            {[job.company, shortLocation(job.location), source].filter(Boolean).join(' · ')}
          </p>
        </div>
        <div className="mj-jobtags">
          {workType ? <span className="mj-pill mj-pill-plain">{workType}</span> : null}
          {job.percent !== undefined ? (
            // hue 0 is red and 120 is green
            <span className="mj-pill mj-pill-match" style={{ '--hue': job.percent * 1.2 }}>
              {matchLabel(job.percent)} · {job.percent}%
            </span>
          ) : null}
        </div>
      </div>

      {job.notes?.map((note) => (
        <p key={note} className="mj-small mj-note">
          {note}
        </p>
      ))}
      {job.explanation ? <p className="mj-small">{job.explanation}</p> : null}
      {job.matched ? (
        <div className="mj-skills">
          {job.matched.map((s) => (
            <span key={s} className="mj-skill mj-skill-have">
              ✓ {s}
            </span>
          ))}
          {job.missing.map((s) => (
            <span key={s} className="mj-skill mj-skill-missing">
              Missing: {s}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mj-jobactions">
        {job.url ? (
          <a
            className="mj-btn mj-btn-ghost"
            href={job.url}
            target="_blank"
            rel="noopener"
            aria-label={`View ${job.title}`}
          >
            View
          </a>
        ) : null}
        {savedStatus ? (
          <span className="mj-pill">
            Saved: {APPLICATION_STATUSES.find((s) => s.value === savedStatus)?.label || savedStatus}
          </span>
        ) : (
          <button
            type="button"
            className="mj-btn mj-btn-primary"
            aria-label={`Save ${job.title}`}
            onClick={() => onSave(job)}
          >
            Save
          </button>
        )}
      </div>
    </li>
  )
}
