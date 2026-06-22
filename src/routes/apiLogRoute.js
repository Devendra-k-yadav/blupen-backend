// routes/apiLogRoutes.js
const express = require("express");
const {
  getAllLogs,
  getLogStats,
  getLogById,
  getLogsByUser,
} = require("../controller/apiLogController");
const { customerMiddleware } = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/authorize");
const validateMongoId = require("../middlewares/validateMongoId");

const router = express.Router();

router.get("/logs", [customerMiddleware, authorize("superadmin")], getAllLogs);
router.get("/logs/stats", [customerMiddleware, authorize("superadmin")], getLogStats);
router.get("/logs/:logId", [customerMiddleware, authorize("superadmin"), validateMongoId("logId")], getLogById);
router.get("/logs/user/:userId", [customerMiddleware, authorize("superadmin"), validateMongoId("userId")], getLogsByUser);

module.exports = router;
