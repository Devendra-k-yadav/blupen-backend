const express = require("express");
const router = express.Router();
const branchMasterController = require("../controller/branch.master.controller");

router.route("/").get(branchMasterController.getBranches);

module.exports = router;
