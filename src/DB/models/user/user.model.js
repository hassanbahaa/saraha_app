import { model, Schema } from "mongoose";
import { SYS_GENDER, SYS_ROLE } from "../../../constant/index.js";
import { object } from "webidl-conversions";

const schema = new Schema(
  {
    userName: {
      type: String,
      required: [true, "User name is required"],
      minlength: 3,
      maxlength: 20,
      trim: true,
      lowercase: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
    },
    password: { type: String, required: [true, "Password is required"] },
    role: {
      type: Number,
      required: false,
      enum: Object.values(SYS_ROLE),
      default: SYS_ROLE.USER,
    },
    gender: {
      type: Number,
      required: false,
      enum: Object.values(SYS_GENDER),
      default: SYS_GENDER.MALE,
    },
    phoneNumber: { type: String, required: [true, "Phone number is required"] },
    profilePicUrl: { type: String },
    isDeleted: { type: Boolean, default: false },
    isVerified: { type: Boolean, default: false },
    token: { type: String },
    expiresAt: { type: Date },
    otp: { type: String },
    otpExpiresAt: { type: Date },
  },
  { timestamps: true },
);

export const User = model("User", schema);
