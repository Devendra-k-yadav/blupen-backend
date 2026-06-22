const express = require('express');
const router = express.Router();
const placementsController = require("../../controller/admin/placementsController");
const { customerMiddleware } = require('../../middlewares/authMiddleware');
const { validatePlacement } = require('../../validators/collegePlacementValidation');
const { checkValidationResult } = require('../../utils/utils');
const multer = require("multer");
const { authorize } = require('../../middlewares/authorize');
const storage = multer.memoryStorage();
const upload = multer({storage:storage})

router.post(
  "/create-studentplacement",
  customerMiddleware,
  authorize("college_admin"),
  upload.single("studentphoto"),
  validatePlacement,
  checkValidationResult,
  placementsController.createPlacement
);

router.post(
  "/get-allstudentplacements",
  customerMiddleware,
  authorize("college_admin"),
  placementsController.getAllPlacements
);

router.get('/studentplacementdetails/:id',customerMiddleware, placementsController.getPlacementById);

router.post('/delete-placement',customerMiddleware, placementsController.deletePlacement);

// // Get placements by college
// router.get('/college/:collegeId', placementsController.getPlacementsByCollege);

// // Get placements by company
// router.get('/company/:companyName', placementsController.getPlacementsByCompany);

// // Get top placements by package
// router.get('/top/packages', placementsController.getTopPlacements);

// // Update a placement
// router.put('/:id', placementsController.updatePlacement);

// // Delete a placement
// router.delete('/:id', placementsController.deletePlacement);

module.exports = router;
