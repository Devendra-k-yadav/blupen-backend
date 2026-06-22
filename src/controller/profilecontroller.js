const { validationResult } = require("express-validator");
const StudentAdmission = require("../model/profileinfo");
const acadamicmodel = require("../model/academicinformation");
const { errorHandler, successHandler } = require("../utils/utils");
const moment = require("moment");
const { User: mobileauth } = require("../model/user");
const { deleteFromS3, uploadToS3 } = require("../helper/uploadHelpers");

const updateProfile = async (req, res) => {
  if (req.body?.type?.length > 0) {
    return res.status(400).json({
      status: 400,
      errores: "Type Mustbe required",
    });
  }
  const errors = validationResult(req);
  if (!errors.isEmpty() && req.body.type === "Admission") {
    return res.status(400).json({
      status: 400,
      errors: errors.array(),
    });
  }
  const {
    type,
    fullName,
    dateOfBirth,
    gender,
    caste,
    city,
    email,
    zipcode,
    state,
    flag,
    _id,
  } = req.body;
  const { userId, mobileNumber } = req.user;

  try {
    
    if (!mobileNumber || !userId) {
      return res.status(400).json({
        status: 400,
        message: "User Not Registered Yet",
      });
    }
    const findeuserDetails = await StudentAdmission.findOne({
      userId: userId,
    });
    if (!findeuserDetails) {
      return errorHandler(res, "User Not Found", 404);
    }

    if (flag === "personal") {
      const personalinfo = {
        userId,
        type,
        fullName,
        email,
        dateOfBirth,
        gender,
        caste,
        city,
        zipcode,
        state,
      };

      const studentprofileDetails = await StudentAdmission.findOneAndUpdate(
        { userId: userId },
        { ...personalinfo, ispersonalInfofilled: true },
        { new: true }
      );

      const userdata = await mobileauth.findById(userId);
      if (userdata.userName !== fullName || userdata.email !== email) {
        const checkisExistingEmail = await mobileauth.findOne({
          email: email,
          _id: { $ne: userId },
        });
        if (checkisExistingEmail) {
          return errorHandler(res, "Email is already in use", 400);
        }
        userdata.userName = fullName;
        userdata.email = email;
        await userdata.save();
      }
      return successHandler(
        res,
        studentprofileDetails,
        "Student admission created successfully with personal information",
        201
      );
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: err.message });
  }
};

const updatefcm = async (req, res) => {
  try {
    const { userId } = req.user;
    const { fcmToken } = req.body;

    if (!fcmToken) {
      return errorHandler(res, "fcmToken is required");
    }

    const updatetoken = await StudentAdmission.findOneAndUpdate(
      { userId: userId },
      { $set: { fcmToken: fcmToken } },
      { new: true }
    );
    if (!updatetoken) {
      return errorHandler(res, "User is Not Found");
    }
    return successHandler(res, updatetoken);
  } catch (error) {
    next(error);
  }
};

const academicInfo = async (req, res) => {
  try {
    const { userId } = req.user;

    const {
      _id,
      tenthBoardOrUniversity,
      tenthCollegeName,
      tenthYearOfPassing,
      tenthPercentage,
      twelthBoardOrUniversity,
      twelthCollegeName,
      twelthYearOfPassing,
      twelthPercentage,
      twelthstream,
      lastQualification,
      lastBoardOrUniversity,
      lastCollegeName,
      lastYearOfPassing,
      lastPercentage,
      specialization,
      tenthdoucment,
      twelthdocument,
      transfercertificate,
      aadharcard,
      passport,
      castedocument,
    } = req.body;
    console.log("req.body", req.body,userId);

    let educationDetails = await acadamicmodel.findOne({ userId: userId });

    if (educationDetails) {
      educationDetails = await acadamicmodel.findByIdAndUpdate(
        educationDetails._id,
        {
          ...req.body,
        },
        { new: true }
      );
      
      const updateprofileData = await StudentAdmission.findOne({
        userId: userId,
        isacademicInfofilled: false,
      });
      
      if (updateprofileData) {
        updateprofileData.isacademicInfofilled = true;
        await updateprofileData.save();
      }

      return successHandler(
        res,
        educationDetails,
        "Education details updated successfully.",
        200
      );
    } else {
      const newEducationDetails = new acadamicmodel({
        userId,
        tenthBoardOrUniversity,
        tenthCollegeName,
        tenthYearOfPassing,
        tenthPercentage,
        twelthBoardOrUniversity,
        twelthCollegeName,
        twelthYearOfPassing,
        twelthPercentage,
        twelthstream,
        lastQualification,
        lastBoardOrUniversity,
        lastCollegeName,
        lastYearOfPassing,
        lastPercentage,
        specialization,
      });

      const updateacademicInfo = await newEducationDetails.save();
      if (updateacademicInfo) {
        const updateUserDetails = await StudentAdmission.findOneAndUpdate(
          { userId: userId },
          { isacademicInfofilled: true },
          { new: true }
        );
      }
      res.status(201).json({
        success: true,
        message: "Education details created successfully.",
        data: newEducationDetails,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error in creating education details.",
      error: error.message,
    });
  }
};

const profileDetails = async (req, res) => {
  const { userId } = req.user;

  try {
    const profiledata = await StudentAdmission.find({
      userId: userId,
    });

    const academicinfo = await acadamicmodel
      .findOne({ userId })
      .populate("currentEducation.instituteName", "Name")
      .populate("currentEducation.courseType", "courseType")
      .populate("currentEducation.stream", "branchName")
      .lean();
    let academicDetails = {};
    if (academicinfo) {
      academicDetails = {
        ...academicinfo,
        tenthdoucment: academicinfo.tenthdoucment || null,
        twelthdocument: academicinfo.twelthdocument || null,
        transfercertificate: academicinfo.transfercertificate || null,
        aadharcard: academicinfo.aadharcard || null,
        passport: academicinfo.passport || null,
        castedocument: academicinfo.castedocument || null,
        graduation: academicinfo.graduation || null,
        migration: academicinfo.migration || null,
        domicile: academicinfo.domicile || null,
        currentEducation: {
          ...academicinfo.currentEducation,
          instituteName:
            academicinfo.currentEducation?.instituteName?.Name || null,
          instituteId:
            academicinfo.currentEducation?.instituteName?._id || null,
          courseType:
            academicinfo.currentEducation?.courseType?.courseType || null,
          courseId: academicinfo.currentEducation?.courseType?._id || null,
          stream: academicinfo.currentEducation?.stream?.branchName || null,
          streamId: academicinfo.currentEducation?.stream?._id || null,
          currentSemister:
            academicinfo.currentEducation?.current_semister || null,
          currentYear: academicinfo.currentEducation?.current_year || null,
          enrollmentNumber:
            academicinfo.currentEducation?.enrollmentNumber || null,
          // academicYear: academicinfo.currentEducation?.academicYear || null,
        },
      };
    }

    const studentacademinInfo = profiledata[0];

    const profileDetails = {
      personalInfo: {
        mobileNumber: studentacademinInfo?.mobileNumber,
        fullName: studentacademinInfo?.fullName,
        gender: studentacademinInfo?.gender,
        email: studentacademinInfo?.email ?? "",
        state: studentacademinInfo?.state,
        zipcode: studentacademinInfo?.zipcode,
        city: studentacademinInfo?.city,
        caste: studentacademinInfo?.caste,
        DOB: moment(studentacademinInfo?.dateOfBirth).format("YYYY-MM-DD"),
      },
      academicInfo: academicDetails,
      isacademicInfofilled: studentacademinInfo?.isacademicInfofilled,
      ispersonalInfofilled: studentacademinInfo?.ispersonalInfofilled,
    };

    // return res.status(200).json({
    //   status: 200,
    //   data: profileDetails,
    //   message: "Fetched Profile details Successfully",
    // });
    return successHandler(
      res,
      profileDetails,
      "Fetched Profile details Successfully",
      200
    );
  } catch (error) {
    return res.status(500).json({
      message: "Something Went Wrong",
      error: error.message,
    });
  }
};

const updateDocuments = async (req, res) => {
  try {
    const { userId } = req.user;
    const files = req.files;
    const body = req.body;

    if ((!files || Object.keys(files).length === 0) && 
        (!body || Object.keys(body).length === 0)) {
      return errorHandler(res, "At least one document must be uploaded or provided", 400);
    }

    console.log("files", files);
    console.log("body", body);

    const isExistacademics = await acadamicmodel.findOne({ userId: userId });
    if (!isExistacademics) {
      return errorHandler(
        res,
        "Academic information not found. Please fill academic details first.",
        400
      );
    }

    const allowedFields = {
      tenthdoucment: "tenthdoucment",
      twelthdocument: "twelthdocument",
      transfercertificate: "transfercertificate",
      aadharcard: "aadharcard",
      passport: "passport",
      castedocument: "castedocument",
      graduation:"graduation",
      migration:"migration",
      domicile:"domicile"
    };

    const updates = {};

    for (const fieldName in allowedFields) {
      const dbFieldName = allowedFields[fieldName];

      
      if (isExistacademics[dbFieldName]) {
        // return errorHandler(
        //   res, 
        //   `${fieldName} already uploaded. Please delete it first`, 
        //   400
        // );
        continue;
      }

      
      if (files && files[fieldName]) {
        const file = files[fieldName][0];
        
        
        const s3Url = await uploadToS3(file, "student_documents");
        if (!s3Url) {
          return errorHandler(res, `Error uploading ${fieldName} to S3`, 400);
        }
        
        updates[dbFieldName] = s3Url;
      }
      
      else if (body && body[fieldName] && typeof body[fieldName] === 'string') {
        const urlString = body[fieldName].trim();
        if (isValidUrl(urlString)) {
          updates[dbFieldName] = urlString;
        } else {
          return errorHandler(
            res, 
            `Invalid URL format for ${fieldName}`, 
            400
          );
        }
      }
    }

    
    // if (Object.keys(updates).length === 0 && !req.) {
    //   return errorHandler(res, "No valid documents to update", 400);
    // }

    if(Object.keys(updates).length > 0){

    Object.assign(isExistacademics, updates);
    await isExistacademics.save();
    }

    return successHandler(
      res,
      isExistacademics,
      "Documents uploaded successfully.",
      201
    );
  } catch (error) {
    return errorHandler(res, error.message, 500);
  }
};

const deleteDocument = async (req, res) => {
  try {
    const { userId } = req.user;
    const { documentType } = req.body;
    const allowedFields = {
      tenthdoucment: "tenthdoucment",
      twelthdocument: "twelthdocument",
      transfercertificate: "transfercertificate",
      aadharcard: "aadharcard",
      passport: "passport",
      castedocument: "castedocument",
      graduation:"graduation",
      migration:"migration",
      domicile:"domicile"
    };
    console.log("documentType", documentType);
    if (!allowedFields[documentType]) {
      return errorHandler(res, "Invalid document type", 400);
    }
    const isExistacademics = await acadamicmodel.findOne({ userId: userId });
    if (!isExistacademics) {
      return errorHandler(
        res,
        "Academic information not found. Please fill academic details first.",
        400
      );
    }
    if (!isExistacademics[allowedFields[documentType]]) {
      return errorHandler(res, `No document found for type ${documentType}`, 404);
    }
    const deleteResult = await deleteFromS3(isExistacademics[allowedFields[documentType]]);
    isExistacademics[allowedFields[documentType]] = undefined;
    await isExistacademics.save();
    return successHandler(
      res,
      isExistacademics,
      `Document of type ${documentType} deleted successfully.`,
      200
    );
  } catch (error) {
    return errorHandler(res, error.message, 500);
  }
};


const isValidUrl = (string) => {
  try {
    const url = new URL(string);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch (err) {
    return false;
  }
};
module.exports = {
  updateProfile,
  profileDetails,
  academicInfo,
  updatefcm,
  updateDocuments,
  deleteDocument
};
