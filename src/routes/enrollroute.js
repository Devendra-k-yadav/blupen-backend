const express = require("express");
const { authMiddleware } = require("../middlewares/authMiddleware");
const enroll = require("../controller/institutecourses");

const router = express.Router();

router.post("/enroll", authMiddleware, enroll.enrollcourse);
router.post("/enrolledcourses", authMiddleware, enroll.getallenrolledcourses);

module.exports = router;
