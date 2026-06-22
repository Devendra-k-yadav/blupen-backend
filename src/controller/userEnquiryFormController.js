const userEnquiryForms = require("../model/userEnquiryForms");
const { User: Users } = require("../model/user");
const { errorHandler, successHandler } = require("../utils/utils");

const createEnquiryForm = async (req, res) => {
  try {
    const payload = { ...req.body };
    const isExistUser = await Users.findOne({
      mobileNumber: payload.mobileNumber,
    });
    if (isExistUser) {
      payload.userId = isExistUser._id;
    }
    const enquieryCreation = await userEnquiryForms.create(payload);
    if (!enquieryCreation) {
      return errorHandler(res, "Failed to create enquiry form", 500);
    }
    return successHandler(
      res,
      enquieryCreation,
      "Enquiry form created successfully",
      200
    );
  } catch (error) {
    return errorHandler(res, error.message, 500);
  }
};

const getEnquiryForms = async (req, res) => {
  try {
    const { page, pageSize } = req.query;
    const enquiryForms = await userEnquiryForms
      .find()
      .skip(parseInt(page))
      .limit(parseInt(pageSize))
      .sort({ createdAt: -1 });

    return successHandler(
      res,
      enquiryForms,
      "Enquiry forms fetched successfully",
      200
    );
  } catch (error) {
    return errorHandler(res, error.message, 500);
  }
};

module.exports = {
  createEnquiryForm,
  getEnquiryForms,
};
