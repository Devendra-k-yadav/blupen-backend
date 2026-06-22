const express = require("express");
const router = express.Router();
const courseMasterController = require("../controller/course.master.controller");

router.route("/").get(courseMasterController.getCourses);

module.exports = router;
