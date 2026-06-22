const { default: mongoose } = require("mongoose");
const Review = require("../model/collegereviews");

const createReview = async (req, res, next) => {
  try {
    const { collegeId, rating, comments, facilityName } = req.body;
    const { userId } = req.user;

    if (!collegeId || !rating || !comments || !facilityName) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const review = new Review({
      collegeId,
      userId,
      rating,
      comments,
      date: new Date(),
      facilityName,
    });

    const savedReview = await review.save();

    res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      data: savedReview,
    });
  } catch (error) {
    next(error);
  }
};

const getCollegeReviews = async (req, res) => {
  try {
    const { collegeId } = req.user;

    // Validate collegeId format
    // if (!mongoose.Types.ObjectId.isValid(collegeId)) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Invalid college ID format",
    //   });
    // }

    const reviews = await Review.find({ collegeId:collegeId })
      .populate("userId", "userName")
      .populate("collegeId", "Name")
      .sort({ date: -1 });

    // Calculate average rating
    const totalReviews = reviews.length;
    let averageRating = 0;

    if (totalReviews > 0) {
      const sumRatings = reviews.reduce(
        (sum, review) => sum + review.rating,
        0
      );
      averageRating = (sumRatings / totalReviews).toFixed(1);
    }

    // Count reviews by rating
    const ratingCounts = {
      5: reviews.filter((r) => r.rating === 5).length,
      4: reviews.filter((r) => r.rating === 4).length,
      3: reviews.filter((r) => r.rating === 3).length,
      2: reviews.filter((r) => r.rating === 2).length,
      1: reviews.filter((r) => r.rating === 1).length,
    };

    const reviewsWithReplies = reviews.map(review => {
      return {
        review: {
          _id: review._id,
          userName: review.userId?.userName || "Anonymous",
          rating: review.rating,
          comments: review.comments,
          date: review.date,
          facilityName: review.facilityName
        },
        reply: review.reply && review.reply.text ? {
          text: review.reply.text,
          collegeName: review.collegeId?.Name || "Unknown College",
          date: review.reply.date
        } : null
      };
    });

    res.status(200).json({
      success: true,
      data: {
        reviewsWithReplies,
        totalReviews,
        averageRating,
        ratingCounts,
      },
    });
  } catch (error) {
    console.error("Error fetching college reviews:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch reviews",
      error: error.message,
    });
  }
};

const replyToReview = async (req, res, next) => {
  try {
    // const { reviewId } = req.params;
    const {reviewId, text } = req.body;
    const { role } = req.user;

    // Validate input
    if (!text) {
      return res.status(400).json({
        success: false,
        message: "Reply text is required",
      });
    }

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID format",
      });
    }


    // Check if review exists
    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    // Verify admin belongs to the college being reviewed
    if (role !== "college_admin") {
      return res.status(403).json({
        success: false,
        message: "You can only reply to reviews for your college",
      });
    }

    review.reply = {
      text,
      date: new Date(),
    };

    const updatedReview = await review.save();

    res.status(200).json({
      success: true,
      message: "Reply added successfully",
      data: updatedReview,
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyReviews = async (req, res) => {
  try {
    const userId = req.user._id;

    const reviews = await Review.find({ userId })
      .populate("collegeId", "name logo")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    console.error("Error fetching user reviews:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch reviews",
      error: error.message,
    });
  }
};

module.exports = {
  createReview,
  getCollegeReviews,
  replyToReview,
};
