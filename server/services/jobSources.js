// Gets real job posts from five job sites.
const { createHash } = require("crypto");
const { findIndustries } = require("./industryService");
const { findCountries } = require("./placeService");
const { findSkills } = require("./skillService");

const HIMALAYAS_JOBS = 2000;
const ARBEITNOW_PAGES = 10;

async function getJson(url, tries = 3) {
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": "MyJobs/1.0" },
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new Error(`${new URL(url).hostname} HTTP ${res.status}`);
    return await res.json();
  } catch (e) {
    if (tries <= 1) throw e;
    await new Promise((resolve) => setTimeout(resolve, 5000));
    return getJson(url, tries - 1);
  }
}

function plainText(html) {
  return (html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function shortHash(text) {
  return createHash("sha1").update(text).digest("hex").slice(0, 16);
}

// the other sites only list remote jobs, so remote is the default
function makeJob({ tags = [], description, work_type = "remote", ...job }) {
  const text = `${job.title} at ${job.company}. ${tags.join(", ")}. ${plainText(description)}`;
  return {
    ...job,
    title: plainText(job.title),
    work_type,
    skills: findSkills(text),
    countries: findCountries(job.location),
    industries: findIndustries(text),
    text,
  };
}

async function remotive() {
  const { jobs } = await getJson("https://remotive.com/api/remote-jobs");
  return jobs.map((j) =>
    makeJob({
      id: String(j.id),
      source: "remotive",
      title: j.title,
      company: j.company_name,
      url: j.url,
      category: j.category,
      location: j.candidate_required_location,
      tags: j.tags,
      description: j.description,
    })
  );
}

async function jobicy() {
  const found = [];
  let cursor = "";
  do {
    const data = await getJson(
      `https://jobicy.com/api/v2/remote-jobs?count=100${cursor && `&cursor=${encodeURIComponent(cursor)}`}`
    );
    found.push(...data.jobs);
    cursor = data.hasMore ? data.nextCursor : "";
  } while (cursor);
  return found.map((j) =>
    makeJob({
      id: `jobicy-${j.id}`,
      source: "jobicy",
      title: j.jobTitle,
      company: j.companyName,
      url: j.url,
      category: [].concat(j.jobIndustry || []).join(", "),
      location: j.jobGeo,
      description: j.jobDescription,
    })
  );
}

async function remoteOk() {
  // the first item is their terms, not a job
  const [, ...jobs] = await getJson("https://remoteok.com/api");
  return jobs.map((j) =>
    makeJob({
      id: `remoteok-${j.id}`,
      source: "remoteok",
      title: j.position,
      company: j.company,
      url: j.url,
      category: "",
      location: j.location,
      tags: j.tags,
      description: j.description,
    })
  );
}

async function himalayas() {
  const found = [];
  let cursor = "";
  while (found.length < HIMALAYAS_JOBS) {
    const data = await getJson(
      `https://himalayas.app/jobs/api?limit=20${cursor && `&cursor=${encodeURIComponent(cursor)}`}`
    );
    found.push(...data.jobs);
    cursor = data.nextCursor;
    if (!cursor) break;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return found.map((j) =>
    makeJob({
      id: `himalayas-${shortHash(j.applicationLink)}`,
      source: "himalayas",
      title: j.title,
      company: j.companyName,
      url: j.applicationLink,
      category: (j.parentCategories || []).join(", "),
      location: (j.locationRestrictions || []).join(", ") || "Worldwide",
      description: j.description,
    })
  );
}

function isEnglish(text) {
  const count = (regex) => (text.match(regex) || []).length;
  return count(/\b(the|and|you|with|our|for)\b/gi) > 2 * count(/\b(und|die|der|mit|für|wir|sie)\b/gi);
}

function findWorkType(job, text) {
  if (job.remote) return "remote";
  // skips things like "hybrid cloud"
  const hybrid =
    /\bhybrid[\s-]+(\w+\s+)?(work|working|model|role|position|schedule|setup|set-up|office|remote|environment|arrangement|policy)|(home office|days?[^.]{0,30}(in|at|from) (the |our )?(office|home))/i;
  const heading = `${job.title} ${job.location}`;
  if (/\bhybrid\b/i.test(heading)) return "hybrid";
  if (/\bremote\b/i.test(heading)) return "remote";
  if (hybrid.test(text)) return "hybrid";
  return /\b(fully remote|remote[ -]first|100% remote(ly)?|work remotely)\b/i.test(text) ? "remote" : "onsite";
}

async function arbeitnow() {
  const found = [];
  for (let page = 1; page <= ARBEITNOW_PAGES; page++) {
    const { data } = await getJson(`https://www.arbeitnow.com/api/job-board-api?page=${page}`);
    if (!data.length) break;
    found.push(...data);
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return found
    .map((j) => ({ ...j, text: plainText(j.description) }))
    .filter((j) => isEnglish(j.text))
    .map((j) =>
      makeJob({
        id: `arbeitnow-${shortHash(j.url)}`,
        source: "arbeitnow",
        title: j.title,
        company: j.company_name,
        url: j.url,
        category: (j.tags || []).join(", "),
        location: j.location,
        work_type: findWorkType(j, j.text),
        description: j.description,
      })
    );
}

async function getRealJobs() {
  const lists = await Promise.all([remotive(), jobicy(), remoteOk(), himalayas(), arbeitnow()]);
  // the same job can show up twice in a feed
  return [...new Map(lists.flat().map((j) => [j.id, j])).values()];
}

module.exports = { getRealJobs };
