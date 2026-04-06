import { Router } from "express";
import { body, param, query } from "express-validator";
import * as records from "../controllers/recordController.js";
import { authenticate, loadUser } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import { handleValidation } from "../middleware/validate.js";
import { ENTRY_TYPES } from "../models/FinancialRecord.js";

const router = Router();

router.use(authenticate, loadUser);

const listValidators = [
  query("type").optional().isIn(ENTRY_TYPES),
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 100 }),
  query("from").optional().isISO8601(),
  query("to").optional().isISO8601(),
  query("category").optional().isString(),
  query("search").optional().isString(),
];

router.get(
  "/",
  requireRole("analyst", "admin"),
  listValidators,
  handleValidation,
  records.listRecords
);

router.get(
  "/:id",
  requireRole("analyst", "admin"),
  [param("id").isMongoId()],
  handleValidation,
  records.getRecord
);

router.post(
  "/",
  requireRole("admin"),
  [
    body("amount").isFloat({ min: 0 }),
    body("type").isIn(ENTRY_TYPES),
    body("category").trim().notEmpty(),
    body("date").isISO8601(),
    body("notes").optional().isString(),
  ],
  handleValidation,
  records.createRecord
);

router.patch(
  "/:id",
  requireRole("admin"),
  [
    param("id").isMongoId(),
    body("amount").optional().isFloat({ min: 0 }),
    body("type").optional().isIn(ENTRY_TYPES),
    body("category").optional().trim().notEmpty(),
    body("date").optional().isISO8601(),
    body("notes").optional().isString(),
  ],
  handleValidation,
  records.updateRecord
);

router.delete(
  "/:id",
  requireRole("admin"),
  [param("id").isMongoId()],
  handleValidation,
  records.deleteRecord
);

export default router;
