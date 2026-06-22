const express = require("express");
const router = express.Router();

const validator = require("../../middlewares/validator");
const authenticateUser = require("../../middlewares/auth");
const verifyOtpSessionToken = require("../../middlewares/verifyOtpSessionToken");
const userController = require("../../controller/collegeAdmin/user.controller");
const { validateRegisterWithCollege } = require("../../validators/user.validation");


router.route("/me").get([authenticateUser], userController.getMyProfile);
router.route("/register").post([verifyOtpSessionToken("OTP_VERIFY"), validator(validateRegisterWithCollege)], userController.registerUserWithCollege);

module.exports = router;