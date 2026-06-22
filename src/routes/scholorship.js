const express = require("express");
const router = express.Router();
const scholarshipController = require("../controller/scholorships");
const { customerMiddleware } = require("../middlewares/authMiddleware");

// Scholarship application routes
// router.post("/student/apply-scholorship",customerMiddleware, scholarshipController.createScholarship);
// router.get("/super-admin/get-allscholorships",customerMiddleware, scholarshipController.getAllScholarships);
// router.get("/super-admin/:id", customerMiddleware,scholarshipController.getApplicationById);
router.post("/super-admin/accept-scholorship",customerMiddleware, scholarshipController.updateScholarshipStatus);
router.post("/super-admin/reject-scholorship",customerMiddleware, scholarshipController.updatePaymentStatus);

module.exports = router;