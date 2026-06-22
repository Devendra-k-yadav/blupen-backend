const express = require("express");
const router = express.Router();

const validator = require("../../middlewares/validator");
const authController = require("../../controller/collegeAdmin/auth.controller");
const { validateUserLogin } = require("../../validators/auth.validation");

router.route("/").post([validator(validateUserLogin)], authController.loginUser);

module.exports = router;
