import { Router } from "express";
import {
  checkUser,
  createUser,
  forgetPassword,
  login,
  loginWithGoogle,
  logout,
  logoutFromAllDevices,
  refreshTokenService,
  resetPassword,
  sendOTP,
  signup,
  userTwoStep,
  verifyAccount,
  verifyLogin,
} from "./auth.service.js";
import {
  BadRequestException,
  compare,
  ConflictException,
  generateTokens,
  hash,
  NotFoundException,
  SYS_MESSAGE,
  SYS_ROLE,
  verfiyToken,
} from "../../common/index.js";
import { encyption } from "../../common/utils/encryption.utils.js";
import { loginSchema, signupSchema } from "./auth.validation.js";
import { isValid } from "../../middlewares/validation.middle.js";
import { fileUpload } from "../../common/utils/multer.utils.js";
import { isAuthenticated } from "./../../middlewares/authintcaion.middleware.js";
const router = Router();

router.post(
  "/signup",
  fileUpload().none(),
  isValid(signupSchema),
  async (req, res, next) => {
    const createdUser = await signup(req.body);
    return res.status(201).json({
      message: SYS_MESSAGE.user.created,
      success: true,
      data: { createdUser },
    });
  },
);

router.post(
  "/login",
  fileUpload().none(),
  isValid(loginSchema),
  async (req, res, next) => {
    const { accessToken, refreshtoken, message } = await login(req.body);
    return res.status(200).json({
      message: message ? "otp send to your mail" : "login successfully",
      success: true,
      data: { accessToken, refreshtoken },
    });
  },
);

router.get("/refresh-token", async (req, res, next) => {
  const { authorization } = req.headers;

  const { accessToken, refreshtoken } =
    await refreshTokenService(authorization);
  return res.status(200).json({
    message: "refresh successfully",
    success: true,
    data: { accessToken, refreshtoken },
  });
});

router.patch("/verify-account", async (req, res, next) => {
  await verifyAccount(req.body);

  return res
    .status(200)
    .json({ message: "email verified successfully", success: true });
});

router.post("/send-otp", async (req, res, next) => {
  await sendOTP(req.body);

  return res
    .status(200)
    .json({ message: "OTP sent successfully", success: true });
});

router.patch(
  "/logout-from-all-devices",
  isAuthenticated,
  async (req, res, next) => {
    await logoutFromAllDevices(req.user);
    return res.status(200).json({
      message: "logged out from all Devices successfully",
      success: true,
    });
  },
);

router.post("/logout", isAuthenticated, async (req, res, next) => {
  await logout(req.payload, req.user);
  return res
    .status(200)
    .json({ message: "logged out successfully", success: true });
});

router.post("/signup/gmail", async (req, res, next) => {
  const { idToken } = req.body;
  const { accessToken, refreshtoken } = await loginWithGoogle(idToken);
  return res.status(200).json({
    message: "login successfull",
    success: true,
    data: { accessToken, refreshtoken },
  });
});

router.patch("/two-step", isAuthenticated, async (req, res, next) => {
  await userTwoStep(req.user);
  return res.status(200).json({ message: "done", success: true });
});
router.post("/verify-login", async (req, res, next) => {
  const { accessToken, refreshtoken } = await verifyLogin(req.body);
  return res.status(200).json({
    message: "done",
    success: true,
    data: { accessToken, refreshtoken },
  });
});

router.post("/forget-password", async (req, res, next) => {
  await forgetPassword(req.body);
  return res.status(200).json({ message: "done", success: true });
});
router.patch("/reset-password", async (req, res, next) => {
  await resetPassword(req.body);
  return res.status(200).json({ message: "done", success: true });
});
export default router;
