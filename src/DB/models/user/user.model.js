import { model, Schema } from "mongoose";
import { SYS_GENDER, SYS_ROLE } from "../../../common/index.js";

const schema = new Schema(
  {
    userName: {
      type: String,
      required: true,
      minlength: 2,
      maxlength: 20,
      trim: true,
      lowercase: true,
    },
    email: { type: String, trim: true, lowercase: true },
    provider: { type: String, enum: ["google", "system"], default: "system" },
    password: {
      type: String,
      required: function () {
        if (this.provider == "google") return false;
        return true;
      },
    },
    gender: {
      type: Number,
      enum: Object.values(SYS_GENDER),
      default: SYS_GENDER.male,
    },
    role: {
      type: Number,
      enum: Object.values(SYS_ROLE),
      default: SYS_ROLE.user,
    },
    phoneNumber: { type: String },

    profilePic: { type: String },
    isEmailVerified: { type: Boolean, default: true },
    credentialsUpdatedAt: { type: Date },
    twoStepVerfication: { type: Boolean, default: false },
   
  },
  {
    timestamps: true,
  },
);
export const User = model("User", schema);
