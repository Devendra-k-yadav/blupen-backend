const express = require("express");

const HomePageController = require("../../controller/collegesController");
const { authMiddleware } = require("../../middlewares/authMiddleware");

const router = express.Router();

router.route("/home-page").get(HomePageController.getallcollegedata1)

module.exports = router;