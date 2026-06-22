const Application = require("../../model/applicationSchema");
const { User: mobileauth } = require("../../model/user");
const { successHandler, errorHandler } = require("../../utils/utils");
const studentDetails = require("../../model/academicinformation");
const StudetnProfile = require("../../model/profileinfo");
const StudentAdmission = require("../../model/profileinfo");
const educationDetails = require("../../model/academicinformation");

const registeredStudents = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const pageSize = parseInt(req.query.pageSize) || 10;
  const skip = (page - 1) * pageSize;

  const { search, state, status } = req.query;

  const profileMatch = {};
  if (state) profileMatch.state = state;
  if (status === "Active") profileMatch.isSuspended = false;
  if (status === "Suspended") profileMatch.isSuspended = true;

  const searchConditions = [];
  if (search) {
    const searchRegex = { $regex: search, $options: "i" };
    searchConditions.push(
      { fullName: searchRegex },
      { mobileNumber: searchRegex },
      { email: searchRegex },
      { "userData.studentId": searchRegex },
    );
  }

  const basePipeline = [
    { $match: profileMatch },
    {
      $lookup: {
        from: "users",
        localField: "userId",
        foreignField: "_id",
        as: "userData",
      },
    },
    { $match: { userData: { $ne: [] } } },
    ...(searchConditions.length > 0
      ? [{ $match: { $or: searchConditions } }]
      : []),
    { $sort: { createdAt: -1 } },
  ];

  const aggregationPipeline = [
    ...basePipeline,
    {
      $project: {
        _id: 1,
        mobileNumber: 1,
        userId: 1,
        fullName: 1,
        dateOfBirth: 1,
        email: 1,
        gender: 1,
        state: 1,
        studentId: { $arrayElemAt: ["$userData.studentId", 0] },
        isDeleted: { $arrayElemAt: ["$userData.isDelete", 0] },
        status: {
          $cond: [{ $eq: ["$isSuspended", true] }, "Suspended", "Active"],
        },
      },
    },
    { $skip: skip },
    { $limit: pageSize },
  ];

  const countPipeline = [...basePipeline, { $count: "total" }];

  const [profiles, totalItems] = await Promise.all([
    StudentAdmission.aggregate(aggregationPipeline),
    StudentAdmission.aggregate(countPipeline),
  ]);

  const totalCount = totalItems[0]?.total || 0;
  const totalPages = Math.ceil(totalCount / pageSize);

  res.status(200).json({
    message: "Data Fetched Successfully",
    data: profiles,
    status: "Success",
    statusCode: 200,
    currentPage: page,
    pageSize,
    totalItems: totalCount,
    totalPages,
  });
};

const allStudentsApplications = async (req, res, next) => {
  const { page = 1, pageSize = 10, search = "", status } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(pageSize);

  const matchCondition = {};
  if (status) matchCondition.status = status;

  const basePipeline = [
    { $match: matchCondition },
    // 1. Join users collection (studentId refs "users")
    {
      $lookup: {
        from: "users",
        localField: "studentId",
        foreignField: "_id",
        as: "userData",
      },
    },
    { $unwind: { path: "$userData", preserveNullAndEmptyArrays: true } },
    // 2. Join userprofile to get fullName, mobileNumber, caste, gender etc.
    {
      $lookup: {
        from: "userprofiles",
        localField: "studentId",
        foreignField: "userId",
        as: "profileData",
      },
    },
    { $unwind: { path: "$profileData", preserveNullAndEmptyArrays: true } },
    // 3. Join universities
    {
      $lookup: {
        from: "universities",
        localField: "collegeId",
        foreignField: "_id",
        as: "collegeData",
      },
    },
    { $unwind: { path: "$collegeData", preserveNullAndEmptyArrays: true } },
    // 4. Join coursetypes
    {
      $lookup: {
        from: "coursetypes",
        localField: "courseId",
        foreignField: "_id",
        as: "courseData",
      },
    },
    { $unwind: { path: "$courseData", preserveNullAndEmptyArrays: true } },
    // 5. Search across all joined fields
    ...(search && search.trim() !== ""
      ? [
          {
            $match: {
              $or: [
                { branchName: { $regex: search, $options: "i" } },
                { status: { $regex: search, $options: "i" } },
                { applicationId: { $regex: search, $options: "i" } },
                { "profileData.fullName": { $regex: search, $options: "i" } },
                { "profileData.mobileNumber": { $regex: search, $options: "i" } },
                { "userData.studentId": { $regex: search, $options: "i" } },
                { "collegeData.Name": { $regex: search, $options: "i" } },
                { "collegeData.UniversityName": { $regex: search, $options: "i" } },
                { "courseData.courseType": { $regex: search, $options: "i" } },
              ],
            },
          },
        ]
      : []),
    { $sort: { createdAt: -1 } },
  ];

  const aggregationPipeline = [
    ...basePipeline,
    {
      $project: {
        _id: 1,
        applicationId: 1,
        branchName: 1,
        status: 1,
        currentStage: 1,
        applicationDate: 1,
        // from userprofile
        fullName: "$profileData.fullName",
        mobileNumber: "$profileData.mobileNumber",
        gender: "$profileData.gender",
        // from users
        studentId: "$userData.studentId",
        // from universities
        collegeName: "$collegeData.Name",
        // from coursetypes
        courseName: {
          $cond: {
            if: { $ifNull: ["$courseName", false] },
            then: "$courseName",
            else: "$courseData.courseType",
          },
        },
      },
    },
    { $skip: skip },
    { $limit: parseInt(pageSize) },
  ];

  const countPipeline = [...basePipeline, { $count: "totalCount" }];

  const [applications, countResult] = await Promise.all([
    Application.aggregate(aggregationPipeline),
    Application.aggregate(countPipeline),
  ]);

  const totalItems = countResult[0]?.totalCount || 0;

  const pagination = {
    currentPage: parseInt(page),
    pageSize: parseInt(pageSize),
    totalItems,
    totalPages: Math.ceil(totalItems / parseInt(pageSize)),
  };

  return successHandler(res, applications, "Data Fetched Successfully", 200, "Success", pagination);
};

const registeredStudentDetails = async (req, res, next) => {
  try {
    const { studentId } = req.body;

    const studentDetails = await mobileauth.findById({ _id: studentId });

    const studentprofileDetails = await StudetnProfile.findOne({ userId: studentId });

    const studentapplications = await Application.find({ studentId: studentId }).populate("collegeId", "Name");
    
    const studenteducationDetails = await educationDetails?.findOne({ userId: studentId });

    if (!studentDetails || !studentprofileDetails) {
      return errorHandler(res, "Student Details Not Found");
    }

    const generalInfo = {
      userId: studentDetails._id,
      mobileNumber: studentprofileDetails.mobileNumber,
      userName: studentDetails.userName,
      fullName: studentprofileDetails.fullName,
      gender: studentprofileDetails.gender,
      dateOfBirth: studentprofileDetails.dateOfBirth,
      caste: studentprofileDetails.caste,
    };

    const addressInfo = {
      city: studentprofileDetails.city,
      state: studentprofileDetails.state,
      zipcode: studentprofileDetails.zipcode,
    };

    const educationInfo = {
      tenth: {
        boardOrUniversity: studenteducationDetails?.tenthBoardOrUniversity,
        collegeName: studenteducationDetails?.tenthCollegeName,
        yearOfPassing: studenteducationDetails?.tenthYearOfPassing,
        percentage: studenteducationDetails?.tenthPercentage,
      },
      twelth: {
        boardOrUniversity: studenteducationDetails?.twelthBoardOrUniversity,
        collegeName: studenteducationDetails?.twelthCollegeName,
        yearOfPassing: studenteducationDetails?.twelthYearOfPassing,
        percentage: studenteducationDetails?.twelthPercentage,
      },
      lastQualification: {
        degree: studenteducationDetails?.lastQualification ?? "",
        boardOrUniversity: studenteducationDetails?.lastBoardOrUniversity ?? "",
        collegeName: studenteducationDetails?.lastCollegeName ?? "",
        yearOfPassing: studenteducationDetails?.lastYearOfPassing ?? "",
        percentage: studenteducationDetails?.lastPercentage ?? "",
        specialization: studenteducationDetails?.specialization ?? "",
      },
    };

    const studentapplication = studentapplications?.map((eachApplication) => ({
      id:eachApplication?._id,
      branchName: eachApplication?.branchName,
      status: eachApplication?.status,
      applicationDate: eachApplication?.applicationDate,
      collegeName: eachApplication?.collegeId?.Name,
    }));

    const documents = {
      tenthdoucment: studenteducationDetails?.tenthdoucment || "",
      twelthdocument: studenteducationDetails?.twelthdocument || "",
      aadharcard: studenteducationDetails?.aadharcard || "",
      castedocument: studenteducationDetails?.castedocument || "",
      passport: studenteducationDetails?.passport || "",
      transfercertificate: studenteducationDetails?.transfercertificate || "",
    };
    const responseData = {
      generalInfo,
      addressInfo,
      educationInfo,
      documents,
      studentapplication,
    };
    return successHandler(res, responseData);
  } catch (error) {
    next(error);
  }
};

const applicationDetails = async (req, res, next) => {
  try {
    const { applicationId } = req.body;
    const query = {};

    if (!applicationId) {
      errorHandler(res, "Student Id is required");
    }

    if (applicationId) {
      query._id = applicationId;
    }

    const collegeApplications = await Application.findById({
      _id: applicationId,
    })
      .populate("studentId", "userName")
      .populate("collegeId", "Name")
      .populate("courseId", "courseType")
      .lean();

    if (!collegeApplications) {
      return errorHandler(res, "Application not found", 404);
    }

    // Check if studentId exists in the application
    if (!collegeApplications.studentId || !collegeApplications.studentId._id) {
      return errorHandler(
        res,
        "Student information missing in application",
        404
      );
    }

    const getacademicDetails = await studentDetails
      .findOne({
        userId: collegeApplications?.studentId?._id,
      })
      .lean();
    const studentdata = await StudentAdmission.findOne({
      userId: collegeApplications?.studentId?._id,
    }).lean();

    const {
      id: _id,
      userId,
      ...academicDetailswithoutId
    } = getacademicDetails ?? {};
    const {
      courseId,
      collegeId,
      createdAt,
      updatedAt,
      flag,
      ...applicationWithoutIds
    } = collegeApplications;

    const applicationDetails = {
      ...applicationWithoutIds,
      studentId: collegeApplications?.studentId?.userName,
      studentName: collegeApplications?.studentId?.userName,
      collegeName: collegeApplications?.collegeId?.Name,
      courseName: collegeApplications?.courseId?.courseType,
    };
    const { _id: studentId, __v, ...studentDetailsdata } = studentdata ?? {};

    const response = {
      doucmetns: academicDetailswithoutId,
      applicationdata: applicationDetails,
      studentDetails: studentDetailsdata,
    };

    successHandler(res, response);
  } catch (error) {
    next(error);
  }
};

const deletestudentAccount = async (req, res, next) => {
  try {
    const { studentId } = req.body;
    const deleteAccount = await StudetnProfile.findOneAndUpdate(
      { userId: studentId },
      { $set: { isDelete: true } },
      { new: true }
    );
    const deletestudentAccount = await mobileauth.findOneAndUpdate(
      { _id: studentId },
      { $set: { isDelete: true } }
    );
    return successHandler(
      res,
      deleteAccount,
      "Account Deleted Successfully",
      200
    );
  } catch (error) {
    next(error);
  }
};

const suspendstudentAccount = async (req, res, next) => {
  try {
    const { studentId } = req.body;

    const studentProfile = await StudetnProfile.findOne({ userId: studentId });
    if (!studentProfile) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    const isCurrentlySuspended = studentProfile.isSuspended;
    const newSuspensionStatus = !isCurrentlySuspended;


    const suspendAccount = await StudetnProfile.findOneAndUpdate(
      { userId: studentId },
      { $set: { isSuspended: newSuspensionStatus } },
      { new: true }
    );
    const suspendstudentAccount = await mobileauth.findOneAndUpdate(
      { _id: studentId },
      { $set: { isDelete: newSuspensionStatus } }
    );
    return successHandler(
      res,
      suspendAccount,
      "Account Suspended Successfully",
      200
    );
  } catch (error) {
    next(error);
  }
};


module.exports = {
  registeredStudents,
  allStudentsApplications,
  registeredStudentDetails,
  applicationDetails,
  deletestudentAccount,
  suspendstudentAccount,
};
