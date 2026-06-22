const express = require("express");

const reviewController = require("../controller/reviewController");
const { customerMiddleware } = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/authorize");
const validateMongoId = require("../middlewares/validateMongoId");
const validator = require("../middlewares/validator");
const { validateCollegeReview } = require("../validators/reviewsValidation");

const router = express.Router();

router.post(
  "/",
  [customerMiddleware, validator(validateCollegeReview)],
  reviewController.addOrUpdateReview,
);

router.post("/me", [customerMiddleware], reviewController.getMyReviews);

router.post("/college/:id", validateMongoId(), reviewController.getCollegeReviews);

router.get(
  "/admin/all",
  customerMiddleware,
  authorize("college_admin"),
  reviewController.getAllReviews,
);

router.post(
  "/:reviewId/single",
  customerMiddleware,
  validateMongoId("reviewId"),
  reviewController.getSingleReview,
);

router.patch(
  "/admin/:reviewId",
  customerMiddleware,
  validateMongoId("reviewId"),
  authorize("college_admin"),
  reviewController.approveRejectReview,
);

module.exports = router;
