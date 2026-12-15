// Reads uploaded resumes and finds matching jobs.
const { validationResult } = require("express-validator");
const { updateProfile } = require("../services/userService");
const { sanitizePlainText } = require("../utils/sanitize");
const { readResume } = require("../services/resumeService");
const { embedText } = require("../services/embeddingService");
const { callDb } = require("../services/dbService");
const { findSkills, compareSkills } = require("../services/skillService");
const { getFilters, scoreJob } = require("../services/scoreService");

const POOL_SIZE = 200;

async function upload(req, res, next) {
  try {
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      return res.status(400).json({ error: "Upload a PDF, Word (.docx) or .txt file" });
    }

    let text;
    try {
      text = await readResume(req.body, req.headers["content-type"].split(";")[0]);
    } catch {
      return res.status(400).json({ error: "Could not read that file" });
    }
    if (text.length < 50) {
      return res.status(400).json({ error: "No text found in that file. Is it a scanned PDF?" });
    }

    const resumeText = sanitizePlainText(text, 100_000);
    await updateProfile(req.user.id, { resumeText });
    res.json({ resumeText });
  } catch (e) {
    next(e);
  }
}

async function match(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const resumeText = req.body.resumeText || req.user.profile.resumeText;
    if (!resumeText) {
      return res.status(400).json({ error: "Upload a resume first" });
    }

    const { mode } = req.body;
    const limit = req.body.limit || 10;
    const { profile } = req.user;

    const start = performance.now();
    const embedding = await embedText(resumeText);
    const embedded = performance.now();

    const { jobs, queryMs } = await callDb("match", {
      embedding,
      mode: mode || "hnsw",
      // only the experiment sets a mode. It needs plain results and the generated posts.
      realOnly: !mode,
      ...(mode ? { limit } : { ...getFilters(profile), limit: POOL_SIZE }),
    });
    const done = performance.now();

    const resumeSkills = findSkills(resumeText);
    const matches = mode
      ? jobs.map(({ skills, ...job }) => ({ ...job, ...compareSkills(resumeSkills, skills) }))
      : jobs
          .map((job) => ({ ...job, ...scoreJob(job, resumeSkills, profile) }))
          .sort((a, b) => b.percent - a.percent || b.score - a.score)
          .slice(0, limit);

    res.json({
      resumeSkills,
      matches,
      timings: {
        embedMs: embedded - start,
        dbCallMs: done - embedded,
        queryMs,
      },
    });
  } catch (e) {
    next(e);
  }
}

module.exports = { upload, match };
