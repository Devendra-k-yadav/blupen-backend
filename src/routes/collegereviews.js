const express = require("express");
const router = express.Router();
const reviewController = require("../controller/collegereview");
const {
  authMiddleware,
  customerMiddleware,
} = require("../middlewares/authMiddleware");
const { apiendpoints } = require("../utils/apiendpoints");

router.post("/createreview", authMiddleware, reviewController.createReview);
router.post(
  apiendpoints.getallreviews,
  customerMiddleware,
  reviewController.getCollegeReviews
);
// router.put('/:reviewId', reviewController.updateReview);

// Admin routes
router.post(
  apiendpoints.replytoreview,
  customerMiddleware,
  reviewController.replyToReview
);

// Delete route - accessible by owner or admins
// router.delete('/:reviewId', reviewController.deleteReview);

module.exports = router;
