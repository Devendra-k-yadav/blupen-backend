const { uploadToS3 } = require("../../helper/uploadHelpers");
const Banners = require("../../model/banner");
const { errorHandler, successHandler } = require("../../utils/utils");

const createBanner = async (req, res) => {
  try {
    const bannerImage = req.file;
    if (!bannerImage) {
      return errorHandler(res, "Banner Image is required", 404);
    }
    const banner = await uploadToS3(bannerImage, "banner_image");
    const payload = {
      ...req.body,
      logo: banner,
    };
    const bannerCreation = await Banners.create(payload);
    if (!bannerCreation) {
      return errorHandler(res, "Banner Creation Failed", 404);
    }
    return successHandler(
      res,
      bannerCreation,
      "Banner Created Successfully",
      200
    );
  } catch (error) {
    return errorHandler(res, error.message, 500);
  }
};

const getAllBanners = async (req, res) => {
  try {
     const page = parseInt(req.query.page) || 1;
     const pageSize = parseInt(req.query.pagesize) || 10;

     const skip = (page - 1) * pageSize;

     const getBanners = await Banners.find().limit(pageSize).skip(skip);
     return successHandler(
       res,
       getBanners,
       "Banners Fetched Successfully",
       200
     );
  } catch (error) {
    return errorHandler(res, error.message, 500);
  }
};

const deleteBanner = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return errorHandler(res, "Id is required", 404);
    }
    const bannerDeletion = await Banners.findByIdAndDelete(id);
    if (!bannerDeletion) {
      return errorHandler(res, "Banner Deletion Failed", 404);
    }
    return successHandler(res, "Banner Deleted Sucessfully", 200);
  } catch (error) {
    return errorHandler(res, error.message, 500);
  }
};

module.exports = { createBanner, getAllBanners, deleteBanner };
