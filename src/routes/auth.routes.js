const express = require("express");
const router = express.Router();

const authController = require("../controller/auth.controller");
const validator = require("../middlewares/validator");
const verifyOtpSessionToken = require("../middlewares/verifyOtpSessionToken");
const {
  validateforgotPassword,
  validateResetPassword,
  validateRequestRecoveryOtp,
  validateVerifytRecoveryOtp,
  validateNewPhoneOtp,
  validateNewPhoneAndUpdate,
} = require("../validators/auth.validation");

router.post("/recovery/request-otp", [validator(validateRequestRecoveryOtp)], authController.requestRecoveryOtp);
router.post("/recovery/verify-otp", [validator(validateVerifytRecoveryOtp)], authController.verifyRecoveryOtp);

router.post("/recovery/request-phone-otp", [verifyOtpSessionToken("CHANGE_PHONE"), validator(validateNewPhoneOtp)], authController.requestNewPhoneOtp);
router.post("/recovery/verify-phone", [verifyOtpSessionToken("CHANGE_PHONE"), validator(validateNewPhoneAndUpdate)], authController.verifyNewPhoneAndUpdate);

router.route("/refresh").post(authController.refreshToken);
router.route("/logout").post(authController.logout);
router.route("/forgot-password").post([validator(validateforgotPassword)], authController.forgotPassword);
router.route("/reset-password").post([verifyOtpSessionToken("OTP_VERIFY"), validator(validateResetPassword)], authController.resetPassword);


module.exports = router;
