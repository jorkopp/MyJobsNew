// Profile URL and its input checks.
const { Router } = require("express");
const { body } = require("express-validator");
const { updateProfile } = require("../controllers/profileController");
const { requireAuth } = require("../middleware/auth");
const { INDUSTRIES } = require("../data/industries");
const { COUNTRY_CODES } = require("../data/places");
const { WORK_TYPES, RELOCATE_OPTIONS, THEMES } = require("../data/options");

const router = Router();

router.use(requireAuth);

router.patch(
  "/",
  body("resumeText").optional().isString().isLength({ max: 100000 }),
  body("workTypes").optional().isArray({ max: 3 }),
  body("workTypes.*").isIn(WORK_TYPES),
  body("industries").optional().isArray({ max: 12 }),
  body("industries.*").isIn(Object.keys(INDUSTRIES)),
  body("country").optional().isIn(["", ...COUNTRY_CODES]),
  body("city").optional().isString().isLength({ max: 80 }),
  body("relocate").optional().isIn(RELOCATE_OPTIONS),
  body("theme").optional().isIn(THEMES),
  updateProfile
);

module.exports = router;
