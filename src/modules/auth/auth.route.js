import { Router } from "express";
import {
  login,
  register,
  forgetPasswordHandler,
  verifyOtpHandler,
  resetPasswordHandler,
  logoutHandler,
  logoutAllHandler,
} from "./auth.controller.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { validationMiddleware } from "../../middlewares/validation.middleware.js";
import { registerSchema, loginSchema } from "./auth.schema.js";

export const authRouter = Router();
authRouter.post("/register", validationMiddleware(registerSchema), register);
authRouter.post("/login", validationMiddleware(loginSchema), login);
authRouter.post("/forget-password", forgetPasswordHandler);
authRouter.post("/verify-otp", verifyOtpHandler);
authRouter.post("/reset-password", resetPasswordHandler);
authRouter.post("/logout", authMiddleware(), logoutHandler);
authRouter.post("/logout-all", authMiddleware(), logoutAllHandler);

export default authRouter;
