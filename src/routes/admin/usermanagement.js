const express = require("express");

const router = express.Router();
const usermanagementcontroller = require("../../controller/admin/usermanagement");
const { customerMiddleware } = require("../../middlewares/authMiddleware");

router.post(
  "/crete-user",
  customerMiddleware,
  usermanagementcontroller.addCollegeUser
);

router.post(
  "/get-allusers",
  customerMiddleware,
  usermanagementcontroller.allCollegeUsers
);

router.post(
  "/get-user/:id",
  customerMiddleware,
  usermanagementcontroller.getCollegeUserById
);

router.patch(
  "/update-user/:id",
  customerMiddleware,
  usermanagementcontroller.updateCollegeUser
);

router.delete(
  "/delete-user/:id",
  customerMiddleware,
  usermanagementcontroller.deleteCollegeUser
);

router.post(
  "/profile-info",
  customerMiddleware,
  usermanagementcontroller.profileInfo
);

module.exports = router;
