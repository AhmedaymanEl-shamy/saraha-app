import joi from "joi"
import { SYS_GENDER, SYS_ROLE } from "../../common/index.js";
import { golbalFileds } from "../../middlewares/validation.middle.js";
export const signupSchema = joi
  .object({
    userName: golbalFileds.userName,
    email: golbalFileds.email,
    phoneNumber: golbalFileds.phoneNumber,
    gender: golbalFileds.gender,
    role: golbalFileds.role,
    password: golbalFileds.password,
    rePassword: golbalFileds.rePassword
  })
  .messages({ "any.required": "signup data is required" })
  .required();

export const loginSchema = joi.object({
  email:golbalFileds.email,
  password: golbalFileds.password
});