const express = require("express");
const router = express.Router();

const locationController = require("../controller/location.controller");

router.route("/states").get(locationController.getAllStates);
router.route("/cities").get(locationController.getCitiesByState);

module.exports = router;
