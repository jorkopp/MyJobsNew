// The welcome page for people who aren't signed in.
import { Link } from 'react-router-dom'
import './Pages.css'

export default function Landing() {
  return (
    <div className="mj-hero">
      <p className="mj-kicker">Resume matching and job tracking</p>
      <h1>Find jobs that fit your resume.</h1>
      <p className="mj-lead">
        Upload your resume and MyJobs ranks the job posts that match it best. You can see which
        skills each job asks for that your resume is missing, then keep track of the ones you
        apply to.
      </p>
      <div className="mj-hero-actions">
        <Link to="/register" className="mj-btn mj-btn-primary">
          Get started
        </Link>
        <Link to="/login" className="mj-btn mj-btn-ghost">
          Sign in
        </Link>
      </div>
      <ul className="mj-features">
        <li>
          <strong>Match your resume</strong>
          <span>Upload a PDF, Word or text file to get a ranked list of similar job posts.</span>
        </li>
        <li>
          <strong>See missing skills</strong>
          <span>Compare the skills in your resume with the skills in each post.</span>
        </li>
        <li>
          <strong>Track applications</strong>
          <span>Save jobs and update their status from first interest to offer.</span>
        </li>
      </ul>
    </div>
  )
}
