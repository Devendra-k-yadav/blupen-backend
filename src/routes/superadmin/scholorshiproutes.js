const express = require("express")
const { customerMiddleware, authMiddleware } = require("../../middlewares/authMiddleware")
const router = express.Router()
const scholorships = require("../../controller/superadmin/scholorshipmanagement")
const scholorshipsdata = require("../../controller/admin/scholorshipmanagement")

router.post("/get-allscholorships",customerMiddleware,scholorships.getallscholorships)
router.post("/get-allscholorship-details",customerMiddleware,scholorships.scholorshipdetails)
// router.post("/college/student-getprofile",authMiddleware,scholorshipsdata.getstudentDetails)

module.exports = router