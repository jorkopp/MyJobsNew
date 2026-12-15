// Resume upload and matching URLs and their input checks.
const express = require("express");
const { body } = require("express-validator");
const { upload, match } = require("../controllers/resumeController");
const { requireAuth } = require("../middleware/auth");
const { DOCX } = require("../services/resumeService");

const router = express.Router();
router.use(requireAuth);

router.post(
  "/",
  express.raw({ type: ["application/pdf", DOCX, "text/plain"], limit: "4mb" }),
  upload
);

router.post(
  "/match",
  body("resumeText").optional().isString().isLength({ min: 50, max: 100000 }),
  body("mode").optional().isIn(["exact", "hnsw"]),
  body("limit").optional().isInt({ min: 1, max: 25 }).toInt(),
  match
);

module.exports = router;
