// Saved job URLs and their input checks.
const { Router } = require("express");
const { body, param } = require("express-validator");
const { list, create, update, remove } = require("../controllers/applicationController");
const { requireAuth } = require("../middleware/auth");
const { APPLICATION_STATUSES } = require("../data/options");

const router = Router();
router.use(requireAuth);

router.get("/", list);

router.post(
  "/",
  body("externalJobId").isString().trim().isLength({ min: 1, max: 120 }),
  body("title").isString().trim().isLength({ min: 1, max: 500 }),
  body("company").optional().isString().isLength({ max: 300 }),
  body("jobUrl").optional().isString().isLength({ max: 2000 }),
  body("category").optional().isString().isLength({ max: 120 }),
  body("source").optional().isString().isLength({ max: 40 }),
  create
);

router.patch(
  "/:id",
  param("id").isUUID(),
  body("status").isIn(APPLICATION_STATUSES),
  update
);

router.delete("/:id", param("id").isUUID(), remove);

module.exports = router;
