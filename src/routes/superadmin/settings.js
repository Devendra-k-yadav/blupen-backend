const express = require("express");
const systemSettings = require("../../controller/superadmin/settings");
const { customerMiddleware } = require("../../middlewares/authMiddleware");
const validateMongoId = require("../../middlewares/validateMongoId");
const { authorize } = require("../../middlewares/authorize");

const router = express.Router();

router.post(
  "/get-all-system-settings",
  customerMiddleware,
  systemSettings.getSystemSettings
);
router.post(
  "/update-settings",
  customerMiddleware,
  systemSettings.updateSettings
);

router.get("/get-faqs", systemSettings.getAllFaqs);
router.post("/create-faqs", [customerMiddleware, authorize("superadmin")], systemSettings.createFaq);
router.patch("/update-faqs/:id", [customerMiddleware, authorize("superadmin"), validateMongoId()], systemSettings.updateFaq);
router.delete("/delete-faqs/:id", [customerMiddleware, authorize("superadmin"), validateMongoId()], systemSettings.deleteFaq);

module.exports = router;
