// Links to the sites our job posts come from.
import { Fragment } from 'react'
import { JOB_SOURCES } from '../constants/jobSources'

/** Each site asks for a visible link back in return for using their listings. */
export default function JobCredits() {
  return (
    <>
      Job posts come from{' '}
      {Object.values(JOB_SOURCES).map(({ name, url }, i, all) => (
        <Fragment key={name}>
          {i === 0 ? '' : i === all.length - 1 ? ' and ' : ', '}
          <a href={url} target="_blank" rel="noopener">
            {name}
          </a>
        </Fragment>
      ))}
      .
    </>
  )
}
