const { default: mongoose } = require("mongoose");
const { CollegeReview } = require("../model/reviews");
const { successHandler } = require("../utils/utils");

const addOrUpdateReview = async (req, res) => {
  const { userId } = req.user;

  const { categories, review, collegeId } = req.body;

  const values = Object.values(categories);

  const rating = values.reduce((sum, val) => sum + val, 0) / values.length;

  let existingReview = await CollegeReview.findOne({
    collegeId,
    userId,
  });

  if (existingReview) {
    existingReview.categories = categories;
    existingReview.review = review;
    existingReview.rating = Number(rating.toFixed(2));

    await existingReview.save();

    return successHandler(
      res,
      existingReview,
      "Review updated successfully",
      200,
      "Success",
    );
  }

  const newReview = await CollegeReview.create({
    collegeId,
    userId,
    categories,
    review,
    rating: Number(rating.toFixed(2)),
  });

  return successHandler(
    res,
    newReview,
    "Review added successfully",
    201,
    "Success",
  );
};

const getMyReviews = async (req, res) => {
  const { userId } = req.user;

  const review = await CollegeReview.findOne({ userId });

  successHandler(res, review, "Review fetched successfully", 200, "Success");
};

const getCollegeReviews = async (req, res) => {
  const { id: collegeId } = req.params;
  let { rating, category, page = 1, limit = 10 } = req.query;

  page = parseInt(page);
  limit = parseInt(limit);

  const skip = (page - 1) * limit;

  const filter = {
    collegeId,
    isApproved: true,
  };

  // Filter by category field existence
  if (category) {
    filter[`categories.${category}`] = { $exists: true };
  }

  // Overall rating filter
  if (rating) {
    rating = Number(rating);
    filter.rating = { $gt: rating - 1, $lte: rating };
  }

  const [approved, revoked, reviewsCount, ratingStats, reviews, total] =
    await Promise.all([
      CollegeReview.countDocuments({ collegeId, isApproved: true }),

      CollegeReview.countDocuments({ collegeId, isApproved: false }),

      CollegeReview.countDocuments({
        collegeId,
        review: { $ne: "" },
      }),

      CollegeReview.aggregate([
        {
          $match: {
            collegeId: new mongoose.Types.ObjectId(String(collegeId)),
            isApproved: true,
          },
        },
        {
          $group: {
            _id: null,
            avgRating: { $avg: "$rating" },
          },
        },
      ]),

      CollegeReview.find(filter)
        .populate("userId", "userName logo")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      CollegeReview.countDocuments(filter),
    ]);

  const averageRating = ratingStats.length
    ? Number(ratingStats[0].avgRating.toFixed(2))
    : 0;

  const totalPages = Math.ceil(total / limit);

  return successHandler(
    res,
    {
      reviews,
      stats: {
        approved,
        revoked,
        reviewsCount,
        averageRating,
      },
      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
    },
    "Reviews fetched successfully",
    200,
    "Success",
  );
};

const getAllReviews = async (req, res) => {
  let { isApproved, rating, category, page = 1, limit = 10 } = req.query;

  const { collegeId } = req.user;

  page = parseInt(page);
  limit = parseInt(limit);

  const skip = (page - 1) * limit;

  const filter = { collegeId };

  // Boolean parsing
  if (isApproved !== undefined) {
    filter.isApproved = isApproved === "true";
  }

  // Filter by category field existence
  if (category) {
    filter[`categories.${category}`] = { $exists: true };
  }

  // Overall rating filter
  if (rating) {
    rating = Number(rating);
    filter.rating = { $gt: rating - 1, $lte: rating };
  }

  const [approved, revoked, reviewsCount, ratingStats, reviews, total] =
    await Promise.all([
      CollegeReview.countDocuments({ collegeId, isApproved: true }),

      CollegeReview.countDocuments({ collegeId, isApproved: false }),

      CollegeReview.countDocuments({
        collegeId,
        review: { $ne: "" },
      }),

      CollegeReview.aggregate([
        {
          $match: {
            collegeId: new mongoose.Types.ObjectId(String(collegeId)),
            isApproved: true,
          },
        },
        {
          $group: {
            _id: null,
            avgRating: { $avg: "$rating" },
          },
        },
      ]),

      CollegeReview.find(filter)
        .populate("userId", "userName logo")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      CollegeReview.countDocuments(filter),
    ]);

  const averageRating = ratingStats.length
    ? Number(ratingStats[0].avgRating.toFixed(2))
    : 0;

  const totalPages = Math.ceil(total / limit);

  return successHandler(
    res,
    {
      reviews,
      stats: {
        approved,
        revoked,
        reviewsCount,
        averageRating,
      },
      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
    },
    "Reviews fetched successfully",
    200,
    "Success",
  );
};

const getSingleReview = async (req, res) => {
  const { collegeId } = req.user;
  const { reviewId } = req.params;

  const review = await CollegeReview.findOne({
    _id: reviewId,
    collegeId,
  }).populate("userId", "userName logo");

  if (!review) {
    return res.status(404).json({
      success: false,
      message: "Review not found",
    });
  }

  return successHandler(
    res,
    review,
    "Review fetched successfully",
    200,
    "Success",
  );
};

const approveRejectReview = async (req, res) => {
  const { collegeId } = req.user;
  const { reviewId } = req.params;

  const review = await CollegeReview.findOne({ _id: reviewId, collegeId });

  if (!review) {
    return res.status(404).json({
      success: false,
      message: "Review not found",
    });
  }

  const updatedReview = await CollegeReview.findByIdAndUpdate(
    reviewId,
    { isApproved: !review.isApproved },
    { new: true },
  );

  return successHandler(
    res,
    updatedReview,
    `Review ${updatedReview.isApproved ? "approved" : "rejected"} successfully`,
    200,
    "Success",
  );
};

module.exports = {
  addOrUpdateReview,
  getMyReviews,
  getAllReviews,
  getCollegeReviews,
  getSingleReview,
  approveRejectReview,
};
