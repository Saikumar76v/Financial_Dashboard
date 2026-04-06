import { Router } from "express";
import { body } from "express-validator";
import * as auth from "../controllers/authController.js";
import { authenticate, loadUser } from "../middleware/auth.js";
import { handleValidation } from "../middleware/validate.js";

const router = Router();

router.post(
  "/register",
  [
    body("email").isEmail().normalizeEmail(),
    body("password").isLength({ min: 8 }).withMessage("Min 8 characters"),
    body("name").trim().notEmpty(),
  ],
  handleValidation,
  auth.register
);

router.post(
  "/login",
  [
    body("email").isEmail().normalizeEmail(),
    body("password").notEmpty(),
  ],
  handleValidation,
  auth.login
);

router.get("/me", authenticate, loadUser, auth.me);

export default router;
