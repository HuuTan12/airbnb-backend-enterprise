import express from "express";
import { protect } from "../common/middleware/auth.middleware.js";
import { authLimiter } from "../common/middleware/rate-limit.middleware.js";
import { checkValidate } from "../common/middleware/validate.middleware.js";
import { authController } from "../controller/auth.controller.js";
import {
  loginValidation,
  registerValidation,
} from "../validations/auth.validation.js";

const authRouter = express.Router();

// 1. Đăng ký (hỗ trợ cả /register lẫn /signup)
authRouter.post(
  "/register",
  authLimiter,
  checkValidate(registerValidation),
  authController.register,
);
authRouter.post(
  "/signup",
  authLimiter,
  checkValidate(registerValidation),
  authController.register,
);

// 2. Đăng nhập (hỗ trợ cả /login lẫn /signin)
authRouter.post(
  "/login",
  authLimiter,
  checkValidate(loginValidation),
  authController.login,
);
authRouter.post(
  "/signin",
  authLimiter,
  checkValidate(loginValidation),
  authController.login,
);

// 3. Cấp mới Access Token (Enterprise)
authRouter.post("/refresh-token", authController.refreshToken);

// 4. Đăng xuất (Enterprise)
authRouter.post("/logout", protect, authController.logout);

export default authRouter;
