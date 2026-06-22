const express = require("express");

const coursesController = require("../../controller/videoController");
const router = express.Router();

router.post("/details", coursesController.getvideobyid)

module.exports = router;

