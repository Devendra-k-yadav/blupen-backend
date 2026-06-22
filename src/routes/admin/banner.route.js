const express = require("express");

const router = express.Router()
const authnicateUser = require("../../middlewares/authMiddleware");
const { authorize } = require("../../middlewares/authorize");
const bannerController = require("../../controller/superadmin/bannerController")
const multer = require("multer");
const storage = multer.memoryStorage();
const upload = multer({storage:storage})

router.route("/").post(
    authnicateUser.customerMiddleware,
    authorize("superadmin"),
    upload.single("banner"),
    bannerController.createBanner
).get(
     authnicateUser.customerMiddleware,
    authorize("superadmin"),
    bannerController.getAllBanners
)

module.exports = router;