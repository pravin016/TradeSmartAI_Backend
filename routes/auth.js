import express from "express";

import {
  login,
  logout,
  refreshToken,
  register,
} from "../controllers/auth.js";

import authenticateUser from "../middleware/authentication.js";

import { checkEmail } from "../controllers/email.js";

import { signInWithOauth } from "../controllers/oauth.js";

import {
  verifyOtp,
  sendOtp,
} from "../controllers/otp.js";

import {
  updateProfile,
  setLoginPinFirst,
  verifyPin,
  getProfile,
  addFunds,
  withdrawFunds,
} from "../controllers/user.js";

import {
  uploadBiometrics,
  verifyBiometrics,
} from "../controllers/biometrics.js";

const router = express.Router();


// ================= AUTH =================

router.post("/register", register);

router.post("/login", login);

router.post("/logout", authenticateUser, logout);

router.post(
  "/refresh-token",
  refreshToken
);


// ================= EMAIL / OTP =================

router.post(
  "/check-email",
  checkEmail
);

router.post(
  "/send-otp",
  sendOtp
);

router.post(
  "/verify-otp",
  verifyOtp
);


// ================= OAUTH =================

router.post(
  "/oauth",
  signInWithOauth
);


// ================= PROFILE =================

router
  .route("/profile")
  .get(
    authenticateUser,
    getProfile
  )
  .put(
    authenticateUser,
    updateProfile
  );


// ================= PIN =================

router.post(
  "/set-pin",
  authenticateUser,
  setLoginPinFirst
);

router.post(
  "/verify-pin",
  authenticateUser,
  verifyPin
);


// ================= BIOMETRICS =================

router.post(
  "/upload-biometric",
  authenticateUser,
  uploadBiometrics
);

router.post(
  "/verify-biometric",
  authenticateUser,
  verifyBiometrics
);

// ================= FUNDS =================
router.post(
  "/add-funds",
  authenticateUser,
  addFunds
);

router.post(
  "/withdraw-funds",
  authenticateUser,
  withdrawFunds
);


export default router;