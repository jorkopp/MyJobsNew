// Job post tables, saving posts and the vector search.
async function setup(db) {
  await db.query("CREATE EXTENSION IF NOT EXISTS vector");
  await db.query(`
    CREATE TABLE IF NOT EXISTS jobs (
      id text PRIMARY KEY,
      source text NOT NULL,
      title text NOT NULL,
      company text,
      url text,
      category text,
      location text,
      skills text[] NOT NULL,
      embedding vector(1024) NOT NULL
    )`);
  await db.query(
    `ALTER TABLE jobs
       ADD COLUMN IF NOT EXISTS work_type text NOT NULL DEFAULT 'remote',
       ADD COLUMN IF NOT EXISTS countries text[] NOT NULL DEFAULT '{}',
       ADD COLUMN IF NOT EXISTS industries text[] NOT NULL DEFAULT '{}'`
  );
  return { ok: true };
}

async function saveJobs(db, { jobs }) {
  await db.query(
    `INSERT INTO jobs
       (id, source, title, company, url, category, location, skills, embedding,
        work_type, countries, industries)
     SELECT id, source, title, company, url, category, location, skills, embedding::vector,
            work_type, coalesce(countries, '{}'), coalesce(industries, '{}')
     FROM jsonb_to_recordset($1::jsonb) AS j(
       id text, source text, title text, company text, url text,
       category text, location text, skills text[], embedding text, work_type text,
       countries text[], industries text[])
     ON CONFLICT (id) DO UPDATE SET
       title = EXCLUDED.title, skills = EXCLUDED.skills,
       embedding = EXCLUDED.embedding, work_type = EXCLUDED.work_type`,
    [JSON.stringify(jobs.map((j) => ({ ...j, embedding: JSON.stringify(j.embedding) })))]
  );
  return { saved: jobs.length };
}

/** For posts that are already embedded, so changing a label doesn't mean paying to embed again. */
async function updateDetails(db, { jobs }) {
  await db.query(
    `UPDATE jobs SET location = j.location, skills = j.skills, work_type = j.work_type,
       countries = j.countries, industries = j.industries
     FROM jsonb_to_recordset($1::jsonb) AS j(
       id text, location text, skills text[], work_type text, countries text[], industries text[])
     WHERE jobs.id = j.id`,
    [JSON.stringify(jobs)]
  );
  return { updated: jobs.length };
}

async function listIds(db) {
  const { rows } = await db.query("SELECT id FROM jobs");
  return { ids: rows.map((r) => r.id) };
}

/** Drops real posts that are no longer in the feeds. */
async function removeOldJobs(db, { currentIds }) {
  const { rowCount, affectedRows } = await db.query(
    "DELETE FROM jobs WHERE source <> 'sample' AND id <> ALL($1::text[])",
    [currentIds]
  );
  return { removed: rowCount ?? affectedRows };
}

async function buildIndex(db) {
  // the default 64MB is too small for 20k vectors and makes the build really slow
  await db.query("SET maintenance_work_mem = '256MB'");
  await db.query(
    "CREATE INDEX IF NOT EXISTS jobs_embedding_idx ON jobs USING hnsw (embedding vector_cosine_ops)"
  );
  await db.query("ANALYZE jobs");
  return { ok: true };
}

const MATCH_SQL = `
  SELECT id, source, title, company, url, category, location, work_type, countries, industries,
         skills,
         1 - (embedding <=> $1::vector) AS score
  FROM jobs
  ORDER BY embedding <=> $1::vector
  LIMIT $2`;

function toPattern(text) {
  return `%${text.replace(/[\\%_]/g, "\\$&")}%`;
}

/** Adds the profile settings to a search. Pushes onto params and returns the SQL conditions. */
function profileFilters({ workTypes, place }, params) {
  const add = (value) => `$${params.push(value)}`;
  const filters = [];
  if (workTypes?.length) filters.push(`work_type = ANY(${add(workTypes)}::text[])`);
  if (place && !place.anywhere) {
    const inCountry = `${add(place.country)}::text = ANY(countries)`;
    const nearby = place.wholeCountry
      ? "true"
      : `location ILIKE ANY(${add(place.cities.map(toPattern))}::text[])`;
    filters.push(`(countries = '{}' OR (${inCountry} AND (work_type = 'remote' OR ${nearby})))`);
  }
  return filters;
}

async function match(db, { embedding, mode, realOnly, workTypes, place, limit, explain }) {
  const params = [JSON.stringify(embedding), limit];
  const filters = profileFilters({ workTypes, place }, params);
  if (realOnly) filters.push("source <> 'sample'");
  const sql = filters.length
    ? MATCH_SQL.replace("ORDER BY", `WHERE ${filters.join(" AND ")}\n  ORDER BY`)
    : MATCH_SQL;
  // hnsw filters after the index search and can come back short, so filtered searches are exact
  const exact = mode === "exact" || filters.length > 0;

  await db.query("BEGIN");
  try {
    await db.query(`SET LOCAL ${exact ? "enable_indexscan" : "enable_seqscan"} = off`);
    // hnsw never returns more rows than ef_search, and 40 is the default
    await db.query(`SET LOCAL hnsw.ef_search = ${Math.max(40, Math.min(Number(limit), 200))}`);
    if (explain) {
      const { rows } = await db.query(`EXPLAIN ${sql}`, params);
      return { plan: rows.map((r) => r["QUERY PLAN"].slice(0, 120)) };
    }
    const start = performance.now();
    const { rows } = await db.query(sql, params);
    return { jobs: rows, queryMs: performance.now() - start };
  } finally {
    await db.query("COMMIT");
  }
}

async function stats(db) {
  const { rows } = await db.query(`
    SELECT count(*)::int AS jobs,
           (count(*) FILTER (WHERE source <> 'sample'))::int AS real_jobs,
           pg_size_pretty(pg_total_relation_size('jobs')) AS total_size,
           pg_size_pretty(pg_relation_size(to_regclass('jobs_embedding_idx'))) AS index_size,
           (SELECT extversion FROM pg_extension WHERE extname = 'vector') AS pgvector,
           current_setting('server_version') AS postgres
    FROM jobs`);
  return rows[0];
}

module.exports = { setup, saveJobs, updateDetails, listIds, removeOldJobs, buildIndex, match, stats };
