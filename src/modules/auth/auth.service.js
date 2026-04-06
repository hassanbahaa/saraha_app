import {
  ConflictException,
  generateToken,
  hashPassword,
  isMatch,
  NotFoundException,
  SYS_MESSAGES,
  SYS_ROLE,
  UnauthorizedException,
} from "../../constant/index.js";
import {
  expiresAt,
  sendOtpEmail,
} from "../../constant/utils/verifyEmail.utils.js";
import { userRepository } from "../../DB/models/user/user.repository.js";
import { tokenRepository } from "../../DB/models/token/token.repository.js";
import { checkUserExist } from "../user/user.service.js";

export async function createUser(user) {
  const userExist = await checkUserExist(user.email);
  if (userExist) {
    throw new ConflictException("User already exist");
  }
  const hashedPassword = await hashPassword(user.password);
  user.password = hashedPassword;
  user.role = SYS_ROLE.USER;
  user.isVerified = false;
  const newUser = await userRepository.create(user);

  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  const hashedOtp = await hashPassword(otpCode);

  await userRepository.update(
    { _id: newUser._id },
    { otp: hashedOtp, otpExpiresAt: expiresAt() },
  );

  await sendOtpEmail(user.email, otpCode);
  return newUser._id;
}

export async function loginUser(user) {
  const userExist = await checkUserExist(user.email);
  if (!userExist) {
    throw new NotFoundException(SYS_MESSAGES.user.NOT_FOUND);
  }
  const userData = await userRepository.getOne({ email: user.email });

  const isPasswordCorrect = await isMatch(user.password, userData.password);
  if (!isPasswordCorrect) {
    throw new UnauthorizedException(
      SYS_MESSAGES.user.INVALID_EMAIL_OR_PASSWORD,
    );
  }
  const refreshToken = generateToken({ userId: userData._id }, "7d");

  const storedToken = await tokenRepository.create({
    token: refreshToken,
    userId: userData._id,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  const accessToken = generateToken(
    {
      userId: userData._id,
      name: userData.userName,
      email: userData.email,
      role: userData.role,
      sessionId: storedToken._id,
    },
    "15m",
  );

  return { accessToken, refreshToken };
}

export async function forgetPassword(email) {
  const user = await checkUserExist(email);
  if (!user) {
    throw new NotFoundException(SYS_MESSAGES.user.NOT_FOUND);
  }

  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  const hashedOtp = await hashPassword(otpCode);

  await userRepository.update(
    { email },
    { otp: hashedOtp, otpExpiresAt: expiresAt() },
  );

  await sendOtpEmail(email, otpCode);
  return true;
}

export async function verifyOtp(email, otp) {
  const user = await checkUserExist(email);
  if (!user || !user.otp || !user.otpExpiresAt) {
    throw new UnauthorizedException("Invalid OTP request");
  }

  if (new Date() > user.otpExpiresAt) {
    throw new UnauthorizedException("OTP expired");
  }

  const isOtpValid = await isMatch(otp, user.otp);
  if (!isOtpValid) {
    throw new UnauthorizedException("Invalid OTP");
  }

  await userRepository.update(
    { email },
    { isVerified: true, otp: null, otpExpiresAt: null },
  );

  return true;
}

export async function resetPassword(email, newPassword) {
  const user = await checkUserExist(email);
  if (!user) {
    throw new NotFoundException(SYS_MESSAGES.user.NOT_FOUND);
  }
  const hashedPassword = await hashPassword(newPassword);
  await userRepository.update(
    { email },
    { password: hashedPassword, otp: null, otpExpiresAt: null },
  );
  return true;
}

export async function logoutAll(userId) {
  await tokenRepository.deleteMany({ userId });
  return true;
}

export async function logoutCurrent(token, userId, sessionId = null) {
  let deletedToken = null;
  if (sessionId) {
    deletedToken = await tokenRepository.delete({ _id: sessionId, userId });
  } else {
    deletedToken = await tokenRepository.delete({ token, userId });
  }

  await userRepository.update(
    { _id: userId },
    { token: null, expiresAt: null },
  );

  if (!deletedToken) {
    throw new UnauthorizedException("Invalid or already revoked token");
  }
  return true;
}
