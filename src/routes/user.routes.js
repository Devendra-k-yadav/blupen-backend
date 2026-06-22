const multer = require("multer");
const express = require("express");

const validator = require("../middlewares/validator");
const authenticateUser = require("../middlewares/auth");
const verifyOtpSessionToken = require("../middlewares/verifyOtpSessionToken");
const userController = require("../controller/user.controller");
const { validateUserLogin } = require("../validators/auth.validation");
const fileFilter = require("../middlewares/fileFilter");

const router = express.Router();
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 20 * 1024 * 1024,
  },
});

router.route("/me").get([authenticateUser], userController.getMyProfile);

router
  .route("/")
  .post([validator(validateUserLogin)], userController.registerOrLoginUser);

router
  .route("/contact")
  .patch([authenticateUser, verifyOtpSessionToken("OTP_VERIFY")], userController.updateContactInfo);

router
  .route("/profile/image")
  .put([authenticateUser, upload.single("image")], userController.uploadProfileImage)
  .delete([authenticateUser], userController.removeProfileImage);


module.exports = router;