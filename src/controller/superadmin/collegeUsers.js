const commonHelper = require("../../helper/commonHelper");
const collegeusers = require("../../model/auth");
const collegeModel = require("../../model/University");
const { successHandler, errorHandler } = require("../../utils/utils");

const getallCollegeUsers = async (req, res, next) => {
  try {
    const { page, pagesize, search } = req.body;
    let query = {};

    const options = {
      page: page || 1,
      pagesize: pagesize || 10,
      populate: {
        path: "collegeName",
        select: "Name State District Website Location UniversityType",
      },
      select: "userName email role status mobileNumber",
    };

    if (search) {
      query = {
        $or: [
          {
            userName: { $regex: search, $options: "i" },
            email: { $regex: search, $options: "i" },
            firstName: { $regex: search, $options: "i" },
            lastName: { $regex: search, $options: "i" },
          },
        ],
      };

      const matchingColleges = await collegeModel.find(
        { Name: { $regex: search, $options: "i" } },
        { _id: 1 }
      );

      const collegeIds = matchingColleges.map((college) => college._id);

      if (collegeIds.length > 0) {
        query.$or.push({ collegeName: { $in: collegeIds } });
      }
    }

    const allCollegeUsers = await commonHelper.find(
      collegeusers,
      query,
      options
    );

    const pagination = {
      currentPage: allCollegeUsers?.currentPage,
      pageSize: pagesize,
      totalItems: allCollegeUsers?.totalData,
      totalPages: allCollegeUsers?.totalPages,
    };

    return successHandler(
      res,
      allCollegeUsers?.data,
      "All College Users Fetched Successfully",
      200,
      "Success",
      pagination
    );
  } catch (error) {
    next(error);
  }
};

const updateCollegeStatus = async (req, res, next) => {
  try {
    const { status, collegeId } = req.body;
    const {role} = req.user
    const updatestatus = await collegeusers.findByIdAndUpdate(
      { _id: collegeId },
      { $set: { status: status } },
      { return: true }
    );
    
    if (!updatestatus) {
      return errorHandler(res, "College user not found");
    }
    return successHandler(res, updatestatus);
  } catch (error) {
    next(error);
  }
};

module.exports = { getallCollegeUsers, updateCollegeStatus };
