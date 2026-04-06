import { Router } from "express";
import {
  getProfileHandler,
  updateProfileHandler,
  deleteProfileHandler,
} from "./user.controller.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import {
  upload,
  validateMagicNumbers,
  IMAGE_SIGNATURES,
} from "../../middlewares/upload.middleware.js";

export const userRouter = Router();

userRouter.use(authMiddleware());

userRouter.get("/profile", getProfileHandler);
userRouter.put(
  "/profile",
  upload.single("profilePic"),
  validateMagicNumbers(IMAGE_SIGNATURES),
  updateProfileHandler,
);
userRouter.delete("/profile", deleteProfileHandler);

export default userRouter;
