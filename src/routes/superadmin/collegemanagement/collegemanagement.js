const express = require('express');
const { customerMiddleware } = require('../../../middlewares/authMiddleware');
const colleges = require('../../../controller/superadmin/collegemanagement/collegemanagement');
const { authorize } = require("../../../middlewares/authorize");

const router = express.Router();

router.post('/get-all-colleges-data', customerMiddleware,authorize("superadmin"), colleges.getAllColleges);

module.exports = router;