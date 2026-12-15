// The Skills Needed tab: missing skills and where to learn them.
import { SKILL_GUIDE } from '../constants/skillGuide'

const MAX_SKILLS = 12

function findGaps(jobs) {
  const gaps = {}
  for (const job of jobs) {
    for (const skill of job.missing) (gaps[skill] ||= []).push(job)
  }
  return Object.entries(gaps)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, MAX_SKILLS)
}

export default function SkillsToLearn({ jobs }) {
  const gaps = findGaps(jobs)

  if (!gaps.length) {
    return <p className="mj-muted">Your resume covers every skill we found in your top matches.</p>
  }

  return (
    <>
      <p className="mj-muted">
        These skills come up most in your top {jobs.length} matches but aren’t in your resume. If you
        already have one, add it to your resume to improve your matches.
      </p>
      <ul className="mj-joblist">
        {gaps.map(([skill, wantedBy]) => {
          const [description, url] = SKILL_GUIDE[skill] || []
          const titles = [...new Set(wantedBy.map((job) => job.title))]
          return (
            <li key={skill} className="mj-jobcard">
              <div className="mj-jobtop">
                <h2 className="mj-jobtitle">{skill}</h2>
                <span className="mj-pill mj-pill-plain">
                  {wantedBy.length} {wantedBy.length === 1 ? 'job' : 'jobs'}
                </span>
              </div>
              {description ? <p className="mj-skilltext">{description}</p> : null}
              <p className="mj-small">
                Asked for by: {titles.slice(0, 3).join('; ')}
                {titles.length > 3 ? `; and ${titles.length - 3} more` : ''}
              </p>
              {url ? (
                <div className="mj-jobactions">
                  <a
                    className="mj-btn mj-btn-ghost"
                    href={url}
                    target="_blank"
                    rel="noopener"
                    aria-label={`Learn ${skill}`}
                  >
                    Learn
                  </a>
                </div>
              ) : null}
            </li>
          )
        })}
      </ul>
    </>
  )
}
