const express = require('express')

const router = express.Router()
const dashboard = require('../../controller/superadmin/superadmindashboard')
const { customerMiddleware } = require('../../middlewares/authMiddleware')

router.get("/dashboard-details", customerMiddleware, dashboard.dashboardDetails)

module.exports = router