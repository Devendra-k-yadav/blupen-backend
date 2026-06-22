const express = require("express");
const { customerMiddleware } = require("../../middlewares/authMiddleware");
const { authorize } = require("../../middlewares/authorize");
const colleges = require("../../controller/superadmin/collegemangement");
const { checkIsMongooseId } = require("../../utils/utils");

const router = express.Router();

router.get("/get-all-colleges", [customerMiddleware, authorize("superadmin")], colleges.allColleges);
router.get("/get-collegeDetails", [customerMiddleware, authorize("superadmin")], colleges.collegeDetails);
router.get("/registered-colleges", [customerMiddleware, authorize("superadmin")], colleges.getPendingCollegeRegistrations);
router.get("/registered-colleges-details", [customerMiddleware, authorize("superadmin")], colleges.getRegisteredCollegeDetails);
router.post("/college-courses", [customerMiddleware], colleges.collegeprogramsdata);
router.post("/active-deactive-college", [checkIsMongooseId("collegeId"), customerMiddleware], colleges.activeCollege);
router.post("/college-programs", [customerMiddleware], colleges.collegeprograms);

module.exports = router;
