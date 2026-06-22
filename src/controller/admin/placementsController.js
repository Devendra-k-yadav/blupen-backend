const commonHelper = require("../../helper/commonHelper");
const { uploadToS3 } = require("../../helper/uploadHelpers");
const Placements = require("../../model/placements");
const { successHandler } = require("../../utils/utils");

const createPlacement = async (req, res, next) => {
  try {
    
    const { collegeId } = req.user;

    const studentPhotoinfo = req.file;
    let studentphoto
    if(studentPhotoinfo){
     studentphoto = await uploadToS3(studentPhotoinfo,"student_placements")
    }
    
    const payload = {
      ...req.body,
      studentphoto:studentphoto,
      collegeId:collegeId
    }
    const placementCreation = await Placements.create(payload);

    

    return successHandler(
      res,
      placementCreation,
      "New Student Placement Created",
      201
    );
  } catch (error) {
    next(error);
  }
};

const getAllPlacements = async (req, res, next) => {
  try {
    const { collegeId } = req.user;
    const { page, pagesize, search } = req.body;
    const query = { collegeId };

    console.log(collegeId)

    if (search) {
      query.$or = [
        { companyName: { $regex: search, $options: "i" } },
        { position: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }
    const options = {
      page: parseInt(page) || 1,
      pagesize: parseInt(pagesize) || 10,
    };
    

    // const placements = await commonHelper.find(Placements, query, options);
    const placements = await Placements.find(query)
      .populate("collegeId", "name location")
      .populate("courseName","courseType")
      .populate("branchName","branchName")
      .sort({ createdAt: -1 })
      .skip((options.page - 1) * options.pagesize)
      .limit(options.pagesize);
    const totalData = await Placements.countDocuments(query);
    const totalPages = Math.ceil(totalData / options.pagesize);

    const paginationData = {
      currentPage: parseInt(page) || 1,
      pageSize: parseInt(pagesize) || 10,
      totalItems: totalData,
      totalPages: totalPages,
    };

    return successHandler(
      res,
      placements,
      "Placements fetched successfully",
      200,
      "Success",
      paginationData
    );
  } catch (error) {
    next(error);
  }
};

const getPlacementById = async (req, res, next) => {
  try {
    const placement = await Placements.findById(req.params.id);

    if (!placement) {
      return res.status(404).json({
        success: false,
        message: "Placement record not found",
      });
    }

    return successHandler(res, placement);
  } catch (error) {
    next(error);
  }
};

// READ - Get placements by college ID
exports.getPlacementsByCollege = async (req, res) => {
  try {
    const placements = await Placements.find({
      collegeId: req.params.collegeId,
    }).populate("collegeId", "name location");

    res.status(200).json({
      success: true,
      count: placements.length,
      data: placements,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// READ - Get placements by company name
exports.getPlacementsByCompany = async (req, res) => {
  try {
    const placements = await Placements.find({
      companyName: new RegExp(req.params.companyName, "i"),
    });

    res.status(200).json({
      success: true,
      count: placements.length,
      data: placements,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// READ - Get top placements by package (salary)
exports.getTopPlacements = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const placements = await Placements.find()
      .sort({ package: -1 })
      .limit(limit);

    res.status(200).json({
      success: true,
      count: placements.length,
      data: placements,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE - Update a placement record
exports.updatePlacement = async (req, res, next) => {
  try {
    const placement = await Placements.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!placement) {
      return res.status(404).json({
        success: false,
        message: "Placement record not found",
      });
    }

    res.status(200).json({
      success: true,
      data: placement,
    });
  } catch (error) {
    next(error);
  }
};


const deletePlacement = async (req, res) => {
  try {
    const {placementId} = req.body 
    const placement = await Placements.findByIdAndDelete({_id:placementId});

    if (!placement) {
      return res.status(404).json({
        success: false,
        message: "Placement record not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Placement record deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = { createPlacement, getAllPlacements, getPlacementById,deletePlacement };
