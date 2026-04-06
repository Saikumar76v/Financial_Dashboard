import { Router } from "express";
import { body } from "express-validator";
import * as users from "../controllers/userController.js";
import { authenticate, loadUser } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import { handleValidation } from "../middleware/validate.js";
import { ROLES, USER_STATUSES } from "../models/User.js";

const router = Router();

router.use(authenticate, loadUser, requireRole("admin"));

router.get("/", users.listUsers);

router.post(
  "/",
  [
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 8 }),
    body("name").trim().notEmpty(),
    body("role").optional().isIn(ROLES),
    body("status").optional().isIn(USER_STATUSES),
  ],
  handleValidation,
  users.createUser
);

router.patch(
  "/:id",
  [
    body("name").optional().trim().notEmpty(),
    body("role").optional().isIn(ROLES),
    body("status").optional().isIn(USER_STATUSES),
    body("password").optional().isLength({ min: 8 }),
  ],
  handleValidation,
  users.updateUser
);

export default router;
