const express = require("express");
const coursescontroller = require("../controller/coursescontroller");

const router = express.Router();

router.get("/get-allcourses", coursescontroller.getallcourses);

module.exports = router;
