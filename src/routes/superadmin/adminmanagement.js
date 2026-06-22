const express = require("express")
const { customerMiddleware } = require("../../middlewares/authMiddleware")
const admins = require("../../controller/superadmin/adminmanagement")
const { authorize } = require("../../middlewares/authorize")

const router = express.Router()

router.get("/get-all-users", [customerMiddleware, authorize("superadmin")], admins.getAllUsers)
router.get("/get-all-subadmins", [customerMiddleware, authorize("superadmin")], admins.getAllSubAdmins)
router.post("/admin-register", [customerMiddleware, authorize("superadmin")], admins.subadminregister)
router.post("/update-subadmin", [customerMiddleware, authorize("superadmin")], admins.updatesubadmin)
router.post("/delete-subadmin", [customerMiddleware, authorize("superadmin")], admins.deleteCollegeadmin)

module.exports = router