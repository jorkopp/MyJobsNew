// Saves changes to a user's profile.
const { validationResult } = require("express-validator");
const { updateProfile: saveProfile } = require("../services/userService");
const { sanitizePlainText } = require("../utils/sanitize");

async function updateProfile(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { resumeText, city } = req.body;
    const changes = {};
    if (resumeText !== undefined) changes.resumeText = sanitizePlainText(resumeText, 100_000);
    if (city !== undefined) changes.city = sanitizePlainText(city, 80).trim();
    for (const field of ["workTypes", "industries", "country", "relocate", "theme"]) {
      if (req.body[field] !== undefined) changes[field] = req.body[field];
    }

    const u = await saveProfile(req.user.id, changes);
    res.json({ profile: u.profile });
  } catch (e) {
    next(e);
  }
}

module.exports = { updateProfile };
