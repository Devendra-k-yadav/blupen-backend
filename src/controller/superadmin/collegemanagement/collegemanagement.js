const universityModel = require("../../../model/University");
const { successHandler } = require("../../../utils/utils");

const getAllColleges = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.body;
    const pageNumber = parseInt(page);
    const limitNumber = parseInt(limit);

    const skip = (pageNumber - 1) * limitNumber;
    const allColleges = await universityModel
      .find({})
      .populate("State","name")
      .select("_id Name CollegeType State Website")
      .skip(skip)
      .limit(limitNumber);
    const totalItems = await universityModel.countDocuments();
    const pagination = {
      currentPage: pageNumber,
      pageSize: limitNumber,
      totalItems: totalItems,
      totalPages: Math.ceil(totalItems / limitNumber),
    };

    const responseData = allColleges.map(college => ({
      ...college.toObject(),
      State: college.State?.name || null
    }));

    return successHandler(
      res,
      responseData,
      "All colleges fetched successfully",
      200,
      "Success",
      pagination
    );
  } catch (err) {
    next(err);
  }
};
module.exports = {
  getAllColleges,
};
