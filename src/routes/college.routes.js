const express = require("express");
const router = express.Router();

const validateMongoId = require("../middlewares/validateMongoId");
const collegeController = require("../controller/college.controller");


router.route("/").get(collegeController.getAllColleges);

router.route("/:id").get([validateMongoId()], collegeController.getCollegeById)


module.exports = router;