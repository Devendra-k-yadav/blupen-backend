const express = require("express");
const collegecoursescontroller = require("../../controller/admin/collegecoursescontroller");
const { customerMiddleware } = require("../../middlewares/authMiddleware");
const { validateAddBranch } = require("../../validators/branchNameValidation");
const { checkValidationResult } = require("../../utils/utils");
const multer = require("multer");
const { validateCourseType } = require("../../validators/courseTypeValidation");
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const router = express.Router();


router.post(
  "/college/createcollegebranch",
  customerMiddleware,
  collegecoursescontroller.createBranchWithDetails
);

router.post(
  "/college/createcollegecourse",
  customerMiddleware,
  upload.single("courseLogo"),
  validateCourseType,
  checkValidationResult,
  collegecoursescontroller.createCourse
);

router.put(
  "/college/update-college-course/:id",
  customerMiddleware,
  upload.single("courseLogo"),
  validateCourseType,
  collegecoursescontroller.updateCourse
);

router.delete(
  "/college/delete-college-course/:id",
  customerMiddleware,
  collegecoursescontroller.deleteCourse
);

router.post(
  "/college/courses",
  customerMiddleware,
  collegecoursescontroller.collegeCouses
);

router.post(
  "/college/courses/branches",
  customerMiddleware,
  collegecoursescontroller.getAllCoursesWithBranches
);

router.post(
  "/college/courses/updatebranch",
  customerMiddleware,
  collegecoursescontroller.updateCourseBranch
);
router.post(
  "/college/courses/updatebranch-details",
  customerMiddleware,
  collegecoursescontroller.updateBranch
);
router.delete(
  "/college/courses/deletebranch",
  customerMiddleware,
  collegecoursescontroller.deletebranch
);

module.exports = router;
