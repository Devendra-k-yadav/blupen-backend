const express = require("express");
const multer = require("multer");
const path = require("path");
const {
  createcourse,
  getinstituevideos,
  getallvideos,
  getvideobyid,
  createsavedcourse,
  savedCoursesList,
  removecourse
} = require("../controller/videoController");

const dummyvidoesdata = require("../controller/dummycoursesinsert");
const { customerMiddleware } = require("../middlewares/authMiddleware");
const { authMiddleware } = require("../middlewares/authMiddleware");
const saveCourseValidation = require("../validators/saveCourseValidation");
const { checkValidationResult } = require("../utils/utils");

const router = express.Router();

router.post("/create-instituecourse", createcourse);
router.post("/get-institute-videos", getinstituevideos);
router.post("/get-allvideos", authMiddleware, getallvideos);
router.post("/get-alldummyvideos", dummyvidoesdata.createDummyData);
router.post("/get-coursebyId", authMiddleware, getvideobyid);
router.post(
  "/save-course",
  authMiddleware,
  saveCourseValidation,
  checkValidationResult,
  createsavedcourse
);
router.post("/get-all-savedcourses", authMiddleware, savedCoursesList);
router.delete("/remove-course", authMiddleware, removecourse);

module.exports = router;
