const express = require("express");

const collegesController = require("../controller/collegesController");
const dummycontroller = require("../controller/dummydatainsert")
const { authMiddleware } = require("../middlewares/authMiddleware");

const router = express.Router();

// router.post(
//   "/get-allcolleges",
//   authMiddleware,
//   collegesController.getallColleges
// );

router.get("/cities", collegesController.citydetailsbystate);

router.get("/get-allstates", collegesController.getallstates);

router.post(
  "/get-allcollegesdata",
  authMiddleware,
  collegesController.getallcollegedata1
);
router.post(
  "/get-allcollegedetails",
  authMiddleware,
  collegesController.getcollegeDetails
);

router.get("/get-allcolleges", collegesController.getallColleges)

router.get("/get-recentsearches",authMiddleware,collegesController.recentsearchesdata)

router.post("/insert-meny",dummycontroller.upload.single("file"), dummycontroller.createManyUniversities)

module.exports = router;
