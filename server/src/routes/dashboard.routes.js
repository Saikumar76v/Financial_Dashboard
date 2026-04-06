import { Router } from "express";
import { query } from "express-validator";
import * as dashboard from "../controllers/dashboardController.js";
import { authenticate, loadUser } from "../middleware/auth.js";
import { handleValidation } from "../middleware/validate.js";

const router = Router();

router.use(authenticate, loadUser);

router.get(
  "/summary",
  [
    query("from").optional().isISO8601(),
    query("to").optional().isISO8601(),
  ],
  handleValidation,
  dashboard.summary
);

export default router;
