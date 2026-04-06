import {
  createUser,
  loginUser,
  forgetPassword,
  verifyOtp,
  resetPassword,
  logoutAll,
  logoutCurrent,
} from "./auth.service.js";
import { SYS_MESSAGES } from "../../constant/messages.js";
import { BadRequestException } from "../../constant/index.js";

export const register = async (req, res, next) => {
  try {
    const user = req.body;
    const result = await createUser(user);
    res.status(201).json({
      message: "User created successfully, please verify your email",
      userID: result,
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const user = req.body;
    const tokens = await loginUser(user);
    res
      .status(200)
      .json({ message: SYS_MESSAGES.user.LOGIN_SUCCESS, ...tokens });
  } catch (error) {
    next(error);
  }
};

export const forgetPasswordHandler = async (req, res, next) => {
  try {
    await forgetPassword(req.body.email);
    res.status(200).json({ message: "OTP sent to your email" });
  } catch (error) {
    next(error);
  }
};

export const verifyOtpHandler = async (req, res, next) => {
  try {
    await verifyOtp(req.body.email, req.body.otp);
    res.status(200).json({ message: "OTP verified, account is now active" });
  } catch (error) {
    next(error);
  }
};

export const resetPasswordHandler = async (req, res, next) => {
  try {
    await resetPassword(req.body.email, req.body.newPassword);
    res.status(200).json({ message: "Password reset successfully" });
  } catch (error) {
    next(error);
  }
};

export const logoutHandler = async (req, res, next) => {
  try {
    const refreshToken =
      req.body?.refreshToken || req.headers["refresh-token"] || req.token;
    if (!refreshToken) {
      throw new BadRequestException("Refresh token is required");
    }
    await logoutCurrent(
      refreshToken,
      req.user.userId || req.user.id,
      req.user.sessionId,
    );
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    next(error);
  }
};

export const logoutAllHandler = async (req, res, next) => {
  try {
    await logoutAll(req.user.userId || req.user.id);
    res.status(200).json({ message: "Logged out from all devices" });
  } catch (error) {
    next(error);
  }
};
