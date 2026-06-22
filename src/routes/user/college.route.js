const express = require("express");
const router = express.Router();

const collegesController = require("../../controller/collegesController");

router.route("/details").post(collegesController.getcollegeDetails);

module.exports = router;