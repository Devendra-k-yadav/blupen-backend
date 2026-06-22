const express = require("express")
const { customerMiddleware } = require("../../middlewares/authMiddleware")
const authenticateUser = require("../../middlewares/auth")
const dashboardcontroller = require("../../controller/admin/dashboarddata")
const dummydata = require("../../controller/admin/dummy")
const router = express.Router()


router.post("/college/dashboard", authenticateUser, dashboardcontroller.dashboardDetails)
router.post("/college/dashboard/applicationdetails", authenticateUser, dashboardcontroller.studentsdata)
router.post("/college/dashboard/notifications", authenticateUser, dashboardcontroller.notifications)


module.exports = router