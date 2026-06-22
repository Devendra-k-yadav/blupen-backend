const express = require("express")
const { customerMiddleware, authMiddleware } = require("../../middlewares/authMiddleware")
const scholorshipcontroller = require("../../controller/admin/scholorshipmanagement")

const router = express.Router()

router.post("/college/students",customerMiddleware,scholorshipcontroller.allstudents)
router.post("/college/apply-scholorship",authMiddleware,scholorshipcontroller.createScholorship)

router.post("/college/getallscholorships",customerMiddleware,scholorshipcontroller.getallscholorships)
router.post("/college/scholorshipdetails",customerMiddleware,scholorshipcontroller.scholorshipdetails)
router.post("/college/update-scholorshipstatus",customerMiddleware,scholorshipcontroller.updateScholarshipStatus)

module.exports = router