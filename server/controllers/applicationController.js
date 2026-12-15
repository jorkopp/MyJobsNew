// Lists, saves, updates and removes saved jobs.
const { validationResult } = require("express-validator");
const { APPLICATION_STATUSES } = require("../data/options");
const { callDb } = require("../services/dbService");
const { sanitizePlainText } = require("../utils/sanitize");

async function list(req, res, next) {
  try {
    const { applications } = await callDb("listApplications", { userId: req.user.id });
    const grouped = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, []]));
    for (const a of applications) grouped[a.status].push(a);
    res.json({ grouped });
  } catch (e) {
    next(e);
  }
}

async function create(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { externalJobId, source, title, company, jobUrl, category } = req.body;

    const { application } = await callDb("createApplication", {
      userId: req.user.id,
      job: {
        externalJobId,
        source: source || "remotive",
        title: sanitizePlainText(title, 500),
        company: sanitizePlainText(company, 300),
        jobUrl: jobUrl || "",
        category: sanitizePlainText(category, 120),
      },
    });
    if (!application) {
      return res.status(409).json({ error: "You already saved this job" });
    }
    res.status(201).json({ application });
  } catch (e) {
    next(e);
  }
}

async function update(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { application } = await callDb("updateApplication", {
      userId: req.user.id,
      id: req.params.id,
      status: req.body.status,
    });
    if (!application) return res.status(404).json({ error: "Application not found" });
    res.json({ application });
  } catch (e) {
    next(e);
  }
}

async function remove(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { deleted } = await callDb("deleteApplication", {
      userId: req.user.id,
      id: req.params.id,
    });
    if (!deleted) return res.status(404).json({ error: "Application not found" });
    res.status(204).send();
  } catch (e) {
    next(e);
  }
}

module.exports = { list, create, update, remove };
