const express = require("express");
const { customerMiddleware } = require("../../middlewares/authMiddleware");
const notificationcontroller = require("../../controller/admin/notificationscontroller");
const router = express.Router();

router.post(
  "/update-settings-notification",
  customerMiddleware,
  notificationcontroller.updateNotification
);
router.post(
  "/get-settings-notification",
  customerMiddleware,
  notificationcontroller.getSystemNotification
);
router.post(
  "/seat-availabilty/notify",
  customerMiddleware,
  notificationcontroller.branchNotification
);

module.exports = router;
