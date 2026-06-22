const express = require("express");
const { customerMiddleware } = require("../../middlewares/authMiddleware");
const aboutcollegecontroller = require("../../controller/admin/aboutcollege");
const { authorize } = require("../../middlewares/authorize");
const multer = require("multer");
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const router = express.Router();

router.post(
  "/about-college",
  customerMiddleware,
  aboutcollegecontroller.aboutCollege
);
router.post(
  "/update-college",
  customerMiddleware,
  authorize("college_admin"),
  // upload.single("brochure"),
  upload.any(),
  aboutcollegecontroller.updateCollegedetails
);
router.post(
  "/admin/update-college-details",
  customerMiddleware,
  aboutcollegecontroller.updateCollegeData
);

module.exports = router;
