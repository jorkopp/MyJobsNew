// Tables and queries for users and their saved jobs.
const USER_FIELDS = `
  id, email, auth_provider AS "authProvider", profile`;

const APPLICATION_FIELDS = `
  id, external_job_id AS "externalJobId", source, title, company, job_url AS "jobUrl",
  category, status`;

async function setupAccounts(db) {
  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      email text NOT NULL UNIQUE,
      password_hash text,
      auth_provider text NOT NULL DEFAULT 'password',
      profile jsonb NOT NULL DEFAULT '{}',
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )`);
  await db.query(`
    CREATE TABLE IF NOT EXISTS applications (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
      external_job_id text NOT NULL,
      source text NOT NULL,
      title text NOT NULL,
      company text NOT NULL DEFAULT '',
      job_url text NOT NULL DEFAULT '',
      category text NOT NULL DEFAULT '',
      status text NOT NULL DEFAULT 'interested',
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      UNIQUE (user_id, external_job_id)
    )`);
  return { ok: true };
}

/** Comes back empty if the email is already taken. */
async function createUser(db, { email, passwordHash, authProvider }) {
  const { rows } = await db.query(
    `INSERT INTO users (email, password_hash, auth_provider) VALUES ($1, $2, $3)
     ON CONFLICT (email) DO NOTHING RETURNING ${USER_FIELDS}`,
    [email, passwordHash || null, authProvider || "password"]
  );
  return { user: rows[0] || null };
}

async function findUser(db, { id }) {
  const { rows } = await db.query(`SELECT ${USER_FIELDS} FROM users WHERE id = $1`, [id]);
  return { user: rows[0] || null };
}

/** The only query that returns the password hash, for checking a sign in. */
async function findLogin(db, { email }) {
  const { rows } = await db.query(
    `SELECT ${USER_FIELDS}, password_hash AS "passwordHash" FROM users WHERE email = $1`,
    [email]
  );
  return { user: rows[0] || null };
}

async function updateProfile(db, { id, changes }) {
  const { rows } = await db.query(
    `UPDATE users SET profile = profile || $2::jsonb, updated_at = now()
     WHERE id = $1 RETURNING ${USER_FIELDS}`,
    [id, JSON.stringify(changes)]
  );
  return { user: rows[0] || null };
}

async function listApplications(db, { userId }) {
  const { rows } = await db.query(
    `SELECT ${APPLICATION_FIELDS} FROM applications WHERE user_id = $1 ORDER BY updated_at DESC`,
    [userId]
  );
  return { applications: rows };
}

/** Comes back empty if the user already saved this job. */
async function createApplication(db, { userId, job }) {
  const { rows } = await db.query(
    `INSERT INTO applications
       (user_id, external_job_id, source, title, company, job_url, category)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (user_id, external_job_id) DO NOTHING RETURNING ${APPLICATION_FIELDS}`,
    [userId, job.externalJobId, job.source, job.title, job.company, job.jobUrl, job.category]
  );
  return { application: rows[0] || null };
}

async function updateApplication(db, { userId, id, status }) {
  const { rows } = await db.query(
    `UPDATE applications SET status = $3, updated_at = now()
     WHERE id = $1 AND user_id = $2 RETURNING ${APPLICATION_FIELDS}`,
    [id, userId, status]
  );
  return { application: rows[0] || null };
}

async function deleteApplication(db, { userId, id }) {
  const { rows } = await db.query(
    "DELETE FROM applications WHERE id = $1 AND user_id = $2 RETURNING id",
    [id, userId]
  );
  return { deleted: rows.length };
}

module.exports = {
  setupAccounts,
  createUser,
  findUser,
  findLogin,
  updateProfile,
  listApplications,
  createApplication,
  updateApplication,
  deleteApplication,
};
