const express = require("express");
const { superadminendpoints } = require("../../utils/apiendpoints");
const { customerMiddleware } = require("../../middlewares/authMiddleware");
const collegeuserscontrollers = require("../../controller/superadmin/collegeUsers");

const router = express.Router();

router.post(
  superadminendpoints.getallcollegeUsers,
  customerMiddleware,
  collegeuserscontrollers.getallCollegeUsers
);
router.post(
  superadminendpoints.updateCollege,
  customerMiddleware,
  collegeuserscontrollers.updateCollegeStatus
);

module.exports = router;
