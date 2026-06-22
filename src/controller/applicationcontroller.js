const commonHelper = require("../helper/commonHelper");
const XLSX = require("xlsx");
const { sendNotification } = require("../helper/firebaseHelper");
const Application = require("../model/applicationSchema");
const { User: otpMobilmodel } = require("../model/user");
const studentDetails = require("../model/academicinformation");
const { successHandler, errorHandler } = require("../utils/utils");
const ExcelJS = require("exceljs");
const StudentAdmission = require("../model/profileinfo");
const educationDetails = require("../model/academicinformation");
const mongoose = require("mongoose");
const coursesmodel = require("../model/branchdetails");
const University = require("../model/University");
const generateCustomId = require("../utils/idGenerator.util");
const { createnotify } = require("./admin/notificationscontroller");

const createApplication = async (req, res, next) => {
  try {
    const { userId } = req.user;
    const { collegeId, courseId, branchId, branchName } = req.body;

    const university = await University.findById(collegeId);
    if (!university)
      return res
        .status(404)
        .json({ success: false, message: "University not found" });


    const isExistapplication = await Application.find({
      studentId: userId,
      collegeId: collegeId,
    });

    if (isExistapplication?.length) {
      return res.status(400).json({
        message: "You alredy applied for this college",
      });
    }

    const applicationCount = await Application.countDocuments({
      studentId: userId,
    });

    if (applicationCount >= 5) {
      errorHandler(res, "You can only apply to a maximum of 5 courses.");
    }

    const applicationId = await generateCustomId({
      type: "application",
      prefix: "APP",
      collegeName: university.Name,
    });

    // Create the application
    const newApplication = new Application({
      applicationId,
      studentId: userId,
      collegeId,
      courseId,
      branchId,
      branchName,
      status: "pending",
    });

    await newApplication.save();
    if (newApplication?.status === "pending") {
      const updatebranchapplications = await coursesmodel.findOneAndUpdate(
        { branchName: branchId, coursename: courseId },
        {
          $inc: { availableSeats: -1 },
        },
      );
    }

    successHandler(
      res,
      newApplication._id,
      "Application submitted successfully",
    );
  } catch (err) {
    next(err);
  }
};

const createApplication1 = async (req, res, next) => {
  try {
    const { userId } = req.user;
    const {
      collegeId,
      courseId,
      branchId,
      branchName,
      category = "GENERAL",
      primaryEntranceExam,
    } = req.body;

    // ─── 1. Basic required fields check ─────────────────────────────────────
    if (!collegeId || !courseId || !branchId) {
      return errorHandler(
        res,
        "collegeId, courseId, and branchId are required",
        400,
      );
    }

    // ─── 2. Prevent duplicate application to same college + course + branch ──
    const existingApp = await Application.findOne({
      studentId: userId,
      collegeId,
      courseId,
      branchId,
    });

    if (existingApp) {
      return errorHandler(
        res,
        "You have already applied to this course/branch in this college",
        409,
      );
    }

    // ─── 3. Application limit per student (adjust limit as needed) ───────────
    const applicationCount = await Application.countDocuments({
      studentId: userId,
    });
    if (applicationCount >= 5) {
      return errorHandler(
        res,
        "You can only apply to a maximum of 5 courses/branches across all colleges",
        403,
      );
    }

    // ─── 4. Fetch the course/branch details (with eligibility rules) ─────────
    const courseDetails = await coursesmodel
      .findOne({
        collegeUserId: collegeId,
        coursename: courseId,
        branchName: branchId,
      })
      .lean();

    if (!courseDetails) {
      return errorHandler(
        res,
        "Course / branch not found or not available in this college",
        404,
      );
    }

    if (courseDetails.availableSeats <= 0) {
      return errorHandler(
        res,
        "No seats available for this course/branch",
        410,
      );
    }

    const eligibilityRules = courseDetails.eligibilityAndValidation || {};

    // ─── 5. Fetch student's academic profile ────────────────────────────────
    const studentAcademics = await educationDetails.findOne({ userId }).lean();

    if (!studentAcademics || !studentAcademics.lastQualification) {
      return errorHandler(
        res,
        "Your academic profile is incomplete. Please update your education details first.",
        400,
      );
    }

    // ─── 6. Core Eligibility Validation ─────────────────────────────────────
    const errors = [];

    // 6.1 Academic Requirements
    const reqQual = eligibilityRules.academicRequirements;
    if (reqQual) {
      // Get the most recent qualification
      const lastQual = studentAcademics.lastQualification.sort(
        (a, b) => b.yearOfPassing - a.yearOfPassing,
      )[0];

      if (!lastQual) {
        errors.push("No qualifying examination found in your profile.");
      } else {
        // Minimum percentage check
        if (lastQual.lastPercentage < reqQual.minimumPercentage) {
          errors.push(
            `Minimum ${reqQual.minimumPercentage}% required in qualifying exam. You have ${lastQual.percentage || "N/A"}%`,
          );
        }

        // Appearing candidates check
        if (!reqQual.appearingCandidatesAllowed) {
          const currentYear = new Date().getFullYear();
          if (
            lastQual.lastYearOfPassing >= currentYear ||
            !lastQual.lastPercentage
          ) {
            errors.push(
              "Final results must be declared. Appearing candidates are not allowed for this course.",
            );
          }
        }

        // Basic stream/subject group check (expand based on your needs)
        if (
          reqQual.subjectGroup === "PCM" &&
          !["MPC", "PCM"].includes(lastQual.stream)
        ) {
          errors.push(
            "PCM (Physics, Chemistry, Mathematics) stream is required.",
          );
        }
      }
    }

    // 6.2 Entrance Exam Validation
    if (eligibilityRules.acceptedEntranceExams?.length > 0) {
      const acceptedExams = eligibilityRules.acceptedEntranceExams.map(
        (e) => e.examName,
      );

      if (primaryEntranceExam?.examName) {
        if (!acceptedExams.includes(primaryEntranceExam.examName)) {
          errors.push(
            `This course does not accept ${primaryEntranceExam.examName}. Accepted exams: ${acceptedExams.join(", ")}`,
          );
        }

        // Optional cutoff check (if score is provided and results are out)
        const cutoff =
          eligibilityRules.categoryWiseCutoff?.[category.toLowerCase()];
        if (
          primaryEntranceExam.score &&
          cutoff &&
          primaryEntranceExam.score < cutoff
        ) {
          errors.push(
            `Your ${primaryEntranceExam.examName} score is below the ${category} cutoff (${cutoff}).`,
          );
        }
      } else if (
        !acceptedExams.includes("NONE") &&
        !acceptedExams.includes("MERIT_BASED")
      ) {
        errors.push(
          "Entrance exam is mandatory for this course. Please provide valid entrance exam details.",
        );
      }
    }

    // 6.3 Domicile / other basic checks (expand as needed)
    if (eligibilityRules.domicileRequirement?.required) {
      const hasDomicile = studentAcademics.supportingDocuments?.some(
        (d) => d.type === "domicile_certificate" && d.verified,
      );
      if (!hasDomicile) {
        errors.push("Domicile certificate is required for this course.");
      }
    }

    // ─── If validation failed ───────────────────────────────────────────────
    if (errors.length > 0) {
      return errorHandler(res, "Eligibility validation failed", 400, {
        validationErrors: errors,
      });
    }

    // ─── 7. Create the application ──────────────────────────────────────────
    const newApplication = new Application({
      studentId: userId,
      collegeId,
      courseId,
      branchId,
      branchName: branchName || courseDetails.branchName?.branchName,
      status: "submitted",
      category,
      primaryEntranceExam: primaryEntranceExam || null,
      applicationDate: new Date(),
    });

    await newApplication.save();

    await coursesmodel.findOneAndUpdate(
      { _id: courseDetails._id },
      { $inc: { availableSeats: -1 } },
    );

    successHandler(
      res,
      {
        applicationId: newApplication._id,
        status: newApplication.status,
      },
      "Application submitted successfully",
      201,
    );
  } catch (err) {
    console.error("Application creation error:", err);
    next(err);
  }
};

const getstudentapplications = async (req, res, next) => {
  try {
    const { userId } = req.user;
    const { page, pagesize } = req.body;

    const query = {
      studentId: userId,
    };
    const options = {
      populate: [
        { path: "collegeId", populate: ["State registrationfee"] },
        "studentId",
        "branchId",
        "courseId",
      ],
      page: page,
      pagesize: pagesize,
    };

    const myApplications = await commonHelper.find(Application, query, options);

    const data = myApplications?.data?.map((eachApplication) => ({
      // collegeInfo: {
      id: eachApplication?._id,
      collegeName: eachApplication.collegeId?.Name,
      collegelogo: eachApplication.collegeId?.logo,
      collegestate: eachApplication.collegeId?.State?.name,
      collegeAccridation: eachApplication.collegeId?.accreditation,
      collegerating: Number(eachApplication.collegeId?.rating?.toFixed(2)),
      collegereviews: eachApplication?.collegeId?.reviews?.length,
      courseName: eachApplication?.courseId?.courseType,
      branchId: eachApplication?.branchId?.branchName,
      applicationStatus: eachApplication?.status,
      appliedDate: eachApplication?.applicationDate,
      registrationfee: eachApplication?.collegeId?.registrationfee ?? 0,
      paymentStatus:
        eachApplication?.status === "rejected" ? "rejected" : "pending",
      // },
    }));
    const studentInfo = {
      // applicationId: myApplications?.data[0]?._id,
      applicantName: myApplications?.data[0]?.studentId?.userName,
      appliedon: myApplications?.data[0]?.applicationDate,
    };

    const response = {
      collegeInfo: data,
      studentInfo: studentInfo,
    };

    if (myApplications.length <= 0) {
      successHandler(res, [], "Not Applied any College Yet");
    } else {
      successHandler(res, response);
    }
  } catch (error) {
    next(error);
  }
};

const studentapplicationsbasedonCollege = async (req, res, next) => {
  try {
    const {
      type,
      page = 1,
      pagesize = 10,
      search = "",
      status,
      courseName,
    } = req.body;
    const { collegeId } = req.user;

    if (!collegeId) {
      return errorHandler(res, "collegeId is Required");
    }

    const query = { collegeId };
    if (type) {
      query.status = type;
    } else if (status) {
      query.status = status;
    }

    const populateOptions = [
      {
        path: "courseId",
        select: "courseType",
      },
      { path: "studentId", select: "userName" },
    ];

    const applicationsData = await commonHelper.find(Application, query, {
      page,
      pagesize,
      populate: populateOptions,
    });

    // Step 2: Process and filter the applications
    const applicationsWithDetailsAndDocuments = await Promise.all(
      applicationsData?.data?.map(async (application) => {
        // Fetch student details
        const studentDetails = await StudentAdmission.findOne({
          userId: application.studentId?._id,
        })
          .select("fullName")
          .lean();

        // Fetch student documents
        const studentDocuments = await educationDetails
          .findOne({ userId: application.studentId?._id })
          .select(
            "tenthdoucment twelthdocument transfercertificate aadharcard passport castedocument",
          )
          .lean();

        // Exclude _id from student details and student documents
        const {
          _id: studentId,
          fullName,
          ...studentDetailsWithoutId
        } = studentDetails || {};

        const applicationdetails = {
          applicationId: application?._id,
          branchName: application?.branchName,
          studentName: fullName,
          courseId: application?.courseId?.coursename?.courseType,
          appliedDate: application?.applicationDate,
          status: application?.status,
          courseName: application?.courseId?.courseType ?? "",
        };

        return {
          ...applicationdetails,
        };
      }),
    );

    // Step 3: Apply search filter and additional filters to the processed applications
    let filteredApplications = applicationsWithDetailsAndDocuments;

    // Apply search filter if provided
    if (search && search.trim() !== "") {
      const searchLower = search.toLowerCase();
      filteredApplications = filteredApplications.filter((app) => {
        return (
          // Search in student name
          (app.studentName &&
            app.studentName.toLowerCase().includes(searchLower)) ||
          // Search in branch name
          (app.branchName &&
            app.branchName.toLowerCase().includes(searchLower)) ||
          // Search in course name
          (app.courseName &&
            app.courseName.toLowerCase().includes(searchLower)) ||
          // Search in status
          (app.status && app.status.toLowerCase().includes(searchLower))
        );
      });
    }

    // Apply courseName filter if provided
    if (courseName) {
      filteredApplications = filteredApplications.filter(
        (app) =>
          app.courseName &&
          app.courseName.toLowerCase() === courseName.toLowerCase(),
      );
    }

    // Step 4: Apply pagination to the filtered results
    const startIndex = (page - 1) * pagesize;
    const endIndex = page * pagesize;
    const paginatedApplications = filteredApplications.slice(
      startIndex,
      endIndex,
    );

    const pagination = {
      currentPage: parseInt(page),
      totalItems: applicationsData.totalData,
      totalPages: applicationsData.totalPages,
    };

    successHandler(
      res,
      filteredApplications,
      "Data Fetched Successfully",
      200,
      "Success",
      pagination,
    );
  } catch (error) {
    next(error);
  }
};

// More efficient implementation with database-level search and filters
// const studentapplicationsbasedonCollegeOptimized = async (req, res, next) => {
//   try {
//     const { type, page = 1, pagesize = 10, search = "", status, courseName } = req.body;
//     const { collegeId } = req.user;

//     if (!collegeId) {
//       return errorHandler(res, "collegeId is Required");
//     }

//     // Create aggregation pipeline
//     const pipeline = [];

//     // Match by collegeId and status if provided
//     const matchStage = { collegeId: mongoose.Types.ObjectId(collegeId) };
//     // Use the type parameter if provided (for backward compatibility)
//     if (type) {
//       matchStage.status = type;
//     }
//     // Override with status parameter if provided
//     else if (status) {
//       matchStage.status = status;
//     }

//     pipeline.push({ $match: matchStage });

//     // Lookup course information
//     pipeline.push({
//       $lookup: {
//         from: "courses",
//         localField: "courseId",
//         foreignField: "_id",
//         as: "courseInfo"
//       }
//     });

//     // Unwind course array
//     pipeline.push({ $unwind: { path: "$courseInfo", preserveNullAndEmptyArrays: true } });

//     // Lookup course type
//     pipeline.push({
//       $lookup: {
//         from: "coursetypes",
//         localField: "courseInfo.coursename",
//         foreignField: "_id",
//         as: "courseTypeInfo"
//       }
//     });

//     // Unwind course type array
//     pipeline.push({ $unwind: { path: "$courseTypeInfo", preserveNullAndEmptyArrays: true } });

//     // Lookup student details
//     pipeline.push({
//       $lookup: {
//         from: "studentadmissions",
//         localField: "studentId",
//         foreignField: "userId",
//         as: "studentInfo"
//       }
//     });

//     // Unwind student array
//     pipeline.push({ $unwind: { path: "$studentInfo", preserveNullAndEmptyArrays: true } });

//     // Filter by courseName if provided
//     if (courseName) {
//       pipeline.push({
//         $match: {
//           "courseTypeInfo.courseType": { $regex: `^${courseName}$`, $options: "i" }
//         }
//       });
//     }

//     // Search functionality
//     if (search && search.trim() !== "") {
//       pipeline.push({
//         $match: {
//           $or: [
//             { "studentInfo.fullName": { $regex: search, $options: "i" } },
//             { "branchName": { $regex: search, $options: "i" } },
//             { "courseTypeInfo.courseType": { $regex: search, $options: "i" } },
//             { "status": { $regex: search, $options: "i" } }
//           ]
//         }
//       });
//     }

//     // Project the fields we need
//     pipeline.push({
//       $project: {
//         applicationId: "$courseTypeInfo._id",
//         branchName: "$branchName",
//         studentName: "$studentInfo.fullName",
//         courseId: "$courseTypeInfo._id",
//         appliedDate: "$applicationDate",
//         status: "$status",
//         courseName: "$courseTypeInfo.courseType"
//       }
//     });
//     // applicationId: application?.courseId?.coursename?._id,
// //           branchName: application?.branchName,
// //           studentName: fullName,
// //           courseId: application?.courseId?.coursename?.courseType,
// //           appliedDate:application?.applicationDate,
// //           status: application?.status,
// //           courseName: application?.courseId?.coursename?.courseType ?? "",

//     // Count total documents for pagination
//     const totalDocuments = await Application.aggregate([...pipeline, { $count: "total" }]);
//     const totalCount = totalDocuments.length > 0 ? totalDocuments[0].total : 0;

//     // Add pagination
//     pipeline.push({ $skip: (page - 1) * pagesize });
//     pipeline.push({ $limit: parseInt(pagesize) });

//     // Execute the aggregation
//     const applications = await Application.aggregate(pipeline);

//     const pagination = {
//       currentPage: parseInt(page),
//       totalItems: totalCount,
//       totalPages: Math.ceil(totalCount / pagesize),
//     };

//     successHandler(
//       res,
//       applications,
//       "Data Fetched Successfully",
//       200,
//       "Success",
//       pagination
//     );
//   } catch (error) {
//     next(error);
//   }
// };

const studentapplicationsbasedonCollegeOptimized = async (req, res, next) => {
  try {
    const {
      type,
      page = 1,
      pagesize = 10,
      search = "",
      status,
      courseName,
    } = req.body;
    const { collegeId } = req.user;

    if (!collegeId) {
      return errorHandler(res, "collegeId is Required");
    }

    // Create base pipeline stages for matching basic criteria
    const basePipeline = [];

    // Match by collegeId and status if provided
    const matchStage = { collegeId: mongoose.Types.ObjectId(collegeId) };
    // Use the type parameter if provided (for backward compatibility)
    if (type) {
      matchStage.status = type;
    }
    // Override with status parameter if provided
    else if (status) {
      matchStage.status = status;
    }

    basePipeline.push({ $match: matchStage });

    // Lookup course information
    basePipeline.push({
      $lookup: {
        from: "courses",
        localField: "courseId",
        foreignField: "_id",
        as: "courseInfo",
      },
    });

    // Unwind course array
    basePipeline.push({
      $unwind: { path: "$courseInfo", preserveNullAndEmptyArrays: true },
    });

    // Lookup course type
    basePipeline.push({
      $lookup: {
        from: "coursetypes",
        localField: "courseInfo.coursename",
        foreignField: "_id",
        as: "courseTypeInfo",
      },
    });

    // Unwind course type array
    basePipeline.push({
      $unwind: { path: "$courseTypeInfo", preserveNullAndEmptyArrays: true },
    });

    // Lookup student details
    basePipeline.push({
      $lookup: {
        from: "studentadmissions",
        localField: "studentId",
        foreignField: "userId",
        as: "studentInfo",
      },
    });

    // Unwind student array
    basePipeline.push({
      $unwind: { path: "$studentInfo", preserveNullAndEmptyArrays: true },
    });

    // Create filter pipeline (for search and courseName)
    const filterPipeline = [];

    // Filter by courseName if provided
    if (courseName) {
      filterPipeline.push({
        $match: {
          "courseTypeInfo.courseType": {
            $regex: `^${courseName}$`,
            $options: "i",
          },
        },
      });
    }

    // Search functionality
    if (search && search.trim() !== "") {
      filterPipeline.push({
        $match: {
          $or: [
            { "studentInfo.fullName": { $regex: search, $options: "i" } },
            { branchName: { $regex: search, $options: "i" } },
            { "courseTypeInfo.courseType": { $regex: search, $options: "i" } },
            { status: { $regex: search, $options: "i" } },
          ],
        },
      });
    }

    // Project the fields we need
    const projectionStage = {
      $project: {
        applicationId: "$_id",
        branchName: "$branchName",
        studentName: "$studentInfo.fullName",
        courseId: "$courseTypeInfo._id",
        appliedDate: "$applicationDate",
        status: "$status",
        courseName: "$courseTypeInfo.courseType",
      },
    };

    // Count total documents for pagination (after applying all filters)
    const countPipeline = [
      ...basePipeline,
      ...filterPipeline,
      { $count: "total" },
    ];
    const totalDocuments = await Application.aggregate(countPipeline);
    const totalCount = totalDocuments.length > 0 ? totalDocuments[0].total : 0;

    // Complete pipeline for data retrieval
    const dataPipeline = [
      ...basePipeline,
      ...filterPipeline,
      projectionStage,
      { $skip: (page - 1) * pagesize },
      { $limit: parseInt(pagesize) },
    ];

    // Execute the aggregation
    const applications = await Application.aggregate(dataPipeline);

    const pagination = {
      currentPage: parseInt(page),
      totalItems: totalCount,
      totalPages: Math.ceil(totalCount / pagesize),
    };

    successHandler(
      res,
      applications,
      "Data Fetched Successfully",
      200,
      "Success",
      pagination,
    );
  } catch (error) {
    next(error);
  }
};

// Example API route implementation
const appliedCourseFilters = async (req, res, next) => {
  try {
    const { collegeId } = req.user;

    if (!collegeId) {
      return errorHandler(res, "collegeId is Required");
    }

    // Get all unique course names
    const courseNames = await Application.aggregate([
      { $match: { collegeId: mongoose.Types.ObjectId(collegeId) } },
      {
        $lookup: {
          from: "courses",
          localField: "courseId",
          foreignField: "_id",
          as: "courseInfo",
        },
      },
      { $unwind: "$courseInfo" },
      {
        $lookup: {
          from: "coursetypes",
          localField: "courseInfo.coursename",
          foreignField: "_id",
          as: "courseTypeInfo",
        },
      },
      { $unwind: "$courseTypeInfo" },
      { $group: { _id: "$courseTypeInfo.courseType" } },
      { $project: { courseName: "$_id", _id: 0 } },
    ]);

    // Get all available statuses
    const statuses = await Application.distinct("status", {
      collegeId: mongoose.Types.ObjectId(collegeId),
    });

    successHandler(
      res,
      {
        courseNames: courseNames.map((item) => item.courseName),
        statuses,
      },
      "Filters Fetched Successfully",
      200,
      "Success",
    );
  } catch (error) {
    next(error);
  }
};

const safeValue = (val) => {
  return val !== undefined && val !== null ? val.toString() : "N/A";
};

const exportExcelCollegeApplications = async (req, res, next) => {
  try {
    const { collegeId } = req.user;
    const { type, startDate, endDate } = req.body;

    // if (!collegeId) {
    //   return errorHandler(res, "collegeId is Required");
    // }
    // if (!startDate || !endDate) {
    //   return errorHandler(res, "startDate endDate is Required");
    // }

    const query = {};
    if (type) {
      query.status = type;
    }

    if (startDate || endDate) {
      query.applicationDate = {};
      if (startDate) {
        const [day, month, year] = startDate.split("/");
        // MongoDB expects dates in ISO format
        const startDateObj = new Date(`${year}-${month}-${day}T00:00:00.000Z`);
        query.applicationDate.$gte = startDateObj;
      }
      if (endDate) {
        const [day, month, year] = endDate.split("/");
        // Set time to 23:59:59.999 to include the entire day
        const endDateObj = new Date(`${year}-${month}-${day}T23:59:59.999Z`);
        query.applicationDate.$lte = endDateObj;
      }
    }

    // Get applications with populated data
    const applications = await Application.find(query)
      .populate("collegeId")
      .populate("studentId")
      .populate("courseId");
    // Create workbook and worksheet
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Student Applications");

    // Define columns
    worksheet.columns = [
      { header: "Application ID", key: "applicationId", width: 30 },
      { header: "Applied Date", key: "appliedDate", width: 20 },
      { header: "Student Name", key: "studentName", width: 25 },
      { header: "Mobile Number", key: "mobileNumber", width: 25 },
      // { header: "DOB", key: "dateOfBirth", width: 25 },
      // { header: "Student Email", key: "studentEmail", width: 30 },
      { header: "College Name", key: "collegeName", width: 30 },
      { header: "Course", key: "courseName", width: 30 },
      { header: "Branch", key: "branchName", width: 30 },
      { header: "Status", key: "status", width: 15 },
      { header: "Last Updated", key: "updatedAt", width: 20 },
      { header: "Program", key: "program", width: 25 },
      { header: "Academic Year", key: "academicYear", width: 20 },
    ];

    // Add rows
    applications.forEach((application) => {
      worksheet.addRow({
        applicationId: safeValue(application._id),
        appliedDate: safeValue(new Date(application?.applicationDate)),
        studentName: safeValue(application?.studentId?.userName),
        mobileNumber: safeValue(application?.studentId?.mobileNumber),
        // dateOfBirth: safeValue(application?.studentId?.dateOfBirth),
        // studentEmail: safeValue(application?.studentId?.email),
        collegeName: safeValue(application?.collegeId?.Name),
        courseName: safeValue(application?.courseId?.courseType),
        branchName: safeValue(application?.branchName),
        status: safeValue(application?.status),
        academicYear: safeValue(application?.academicYear),
        updatedAt: safeValue(application?.updatedAt),
        program: safeValue(application?.program),
      });
    });

    // Style headers
    worksheet.getRow(1).eachCell((cell) => {
      cell.font = { bold: true };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFD3D3D3" },
      };
    });

    // Set response headers
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=college-applications-${collegeId}.xlsx`,
    );

    // Generate buffer and send response
    const buffer = await workbook.xlsx.writeBuffer();
    res.send(buffer);
  } catch (error) {
    next(error);
  }
};

const getapplicationDetails = async (req, res, next) => {
  try {
    const { applicationId } = req.body;
    const { collegeId } = req.user;
    const query = {};

    if (!applicationId || !collegeId) {
      return errorHandler(res, "Student Id is required");
    }

    if (applicationId) {
      query._id = applicationId;
    }
    if (collegeId) {
      query.collegeId = collegeId;
    }

    const collegeApplications = await Application.findOne(query)
      .populate("studentId", "userName")
      .populate("courseId")
      .lean();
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
    const applicationDetails = {
      ...collegeApplications,
      studentId: collegeApplications?.studentId?.userName,
      studentName: collegeApplications?.studentId?.userName,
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

const savefcm = async (req, res, next) => {
  const { token } = req.body;
  const { userId } = req.user;
  try {
    const user = await otpMobilmodel.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.fcmToken = token;
    await user.save();
    res.status(200).json({ message: "FCM token saved successfully" });
  } catch (error) {
    next(error);
  }
};

const acceptorRejectApplication = async (req, res, next) => {
  const MAX_RETRIES = 3;
  let retryCount = 0;

  // Function to execute the transaction with retry logic
  const executeTransaction = async () => {
    // Start a MongoDB session for the transaction
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const { status, applicationId } = req.body;
      const { collegeId } = req.user;

      const application = await Application.findOne({
        _id: applicationId,
      }).session(session);

      if (!application) {
        await session.abortTransaction();
        session.endSession();
        return errorHandler(res, "Application not found", 404);
      }

      if (
        application.status === "accepted" ||
        application.status === "rejected"
      ) {
        await session.abortTransaction();
        session.endSession();
        return errorHandler(
          res,
          `You cannot update an already ${application?.status} application`,
          400,
        );
      }

      const updatedApplication = await Application.findByIdAndUpdate(
        { _id: applicationId },
        { status: status },
        { new: true, session },
      );

      if (!updatedApplication) {
        await session.abortTransaction();
        session.endSession();
        return errorHandler(res, "Application not found", 404);
      }

      // If application is accepted, update other related documents
      if (updatedApplication?.status === "accepted") {
        const branchId = updatedApplication?.branchId;
        const courseId = updatedApplication?.courseId;

        // Update branch applications (reduce available seats)
        const updatedBranch = await coursesmodel.findOneAndUpdate(
          { branchName: branchId, coursename: courseId },
          { $inc: { availableSeats: -1 } },
          { new: true, session },
        );

        if (!updatedBranch) {
          await session.abortTransaction();
          session.endSession();
          return errorHandler(res, "Failed to update branch seats", 400);
        }

        // Update student education details
        const updatedStudentEducation = await educationDetails.findOneAndUpdate(
          { userId: updatedApplication.studentId },
          {
            $set: {
              "currentEducation.instituteName": collegeId,
              "currentEducation.courseType": updatedApplication.courseId,
              "currentEducation.stream": updatedApplication.branchId,
              "currentEducation.current_semister": "1st",
              "currentEducation.current_year": "1st",
              "currentEducation.enrollmentYear": new Date().getFullYear(),
            },
          },
          { new: true, session },
        );

        if (!updatedStudentEducation) {
          await session.abortTransaction();
          session.endSession();
          return errorHandler(
            res,
            "Failed to update student education details",
            400,
          );
        }
      }

      const user = await StudentAdmission.findOne({
        userId: updatedApplication.studentId,
      }).session(session);

      if (!user) {
        await session.abortTransaction();
        session.endSession();
        return errorHandler(res, "User not found", 404);
      }

      // Commit the transaction BEFORE attempting to send notification
      await session.commitTransaction();
      session.endSession();

      // Try to send notification after transaction is committed
      let notificationSuccess = true;
      const notificationTitle =
        status === "accepted"
          ? "Application Accepted"
          : "Application Status Updated";
      const notificationBody =
        status === "accepted"
          ? "Your application for the course has been accepted."
          : `Your application status has been updated to ${status}.`;

      try {
        const sendNotificationData = await sendNotification(
          user.fcmToken,
          notificationTitle,
          notificationBody,
        );

        notificationResult = await createnotify({
          userId: updatedApplication.studentId,
          status: updatedApplication.status,
          collegeId: collegeId,
          courseId: updatedApplication.courseId,
          branchId: updatedApplication.branchId,
          applicationId: updatedApplication._id,
          title: notificationTitle,
          description: notificationBody,
        });

        // Check if notification was sent successfully
        if (
          !sendNotificationData ||
          (typeof sendNotificationData === "object" &&
            sendNotificationData.error)
        ) {
          notificationSuccess = false;
          console.log(
            "Failed to send notification, but application update was successful",
          );
        }
      } catch (notificationError) {
        notificationSuccess = false;
        console.log(
          notificationError,
          "Notification error, but application update was successful",
        );
      }

      // Return success with additional notification status information
      return {
        success: true,
        data: updatedApplication,
        notificationSuccess: notificationSuccess,
      };
    } catch (error) {
      console.log(error, "Transaction error");
      // Abort the transaction
      await session.abortTransaction();
      session.endSession();

      // Check if this is a transient error that can be retried
      // const isTransientError =
      //   error.name === "MongoServerError" &&
      //   (error.message.includes("Unable to write to collection") ||
      //     error.message.includes("due to catalog changes") ||
      //     error.codeName === "WriteConflict" ||
      //     error.codeName === "SnapshotUnavailable" ||
      //     // MongoDB error codes for transient errors
      //     [112, 213, 11600, 11602, 13436, 251].includes(error.code));

      // if (isTransientError && retryCount < MAX_RETRIES) {
      //   throw error;
      // } else {
      //   // If it's not a transient error or we've hit the retry limit, return the error
      //   return { success: false, error };
      // }
      next(error);
    }
  };

  // Execute the transaction with retries
  try {
    while (retryCount < MAX_RETRIES) {
      try {
        const result = await executeTransaction();

        // If we get here, the transaction completed successfully
        if (result.success) {
          // Check if notification was successful
          if (
            !result.notificationSuccess &&
            result.data.status === "accepted"
          ) {
            return successHandler(res, {
              ...result.data.toObject(),
              message:
                "Your application was accepted but notification failed to send",
            });
          }
          return successHandler(res, result.data);
        } else {
          // If the transaction returned an error intentionally
          return next(result.error);
        }
      } catch (error) {
        retryCount++;
        console.log(
          `Transaction failed with error: ${error.message}. Retrying (${retryCount}/${MAX_RETRIES})...`,
        );

        // Add a small delay before retrying to reduce contention
        if (retryCount < MAX_RETRIES) {
          // Exponential backoff: 100ms, 200ms, 400ms, etc.
          const delay = 100 * Math.pow(2, retryCount - 1);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    // If we've exhausted all retries
    return errorHandler(
      res,
      "Transaction failed after maximum retries. Please try again later.",
      500,
    );
  } catch (error) {
    console.log(error);
    next(error);
  }
};

const allStudentsApplications1 = async (req, res, next) => {
  try {
    const {
      page = 1,
      pageSize = 10,
      search = "",
      status,
      startDate,
      endDate,
    } = req.body;

    // Build match condition for aggregation
    const matchCondition = {};
    if (status) {
      matchCondition.status = status;
    }

    if (startDate || endDate) {
      matchCondition.applicationDate = {};

      if (startDate) {
        const [day, month, year] = startDate.split("/");
        // MongoDB expects dates in ISO format
        const startDateObj = new Date(`${year}-${month}-${day}T00:00:00.000Z`);
        matchCondition.applicationDate.$gte = startDateObj;
      }

      if (endDate) {
        const [day, month, year] = endDate.split("/");
        // Set time to 23:59:59.999 to include the entire day
        const endDateObj = new Date(`${year}-${month}-${day}T23:59:59.999Z`);
        matchCondition.applicationDate.$lte = endDateObj;
      }
    }

    // Add search condition if provided
    const searchPipeline = [];
    if (search && search.trim() !== "") {
      const searchRegex = new RegExp(search, "i");
      searchPipeline.push({
        $match: {
          $or: [
            { branchName: searchRegex },
            { courseName: searchRegex },
            { status: searchRegex },
            { "studentId.userName": searchRegex },
            { "studentId.mobileNumber": searchRegex },
            { "collegeId.Name": searchRegex },
            { "collegeId.UniversityName": searchRegex },
            { "courseId.courseType": searchRegex },
          ],
        },
      });
    }

    // Calculate pagination values
    const skip = (page - 1) * pageSize;

    // Main aggregation pipeline
    const aggregationPipeline = [
      { $match: matchCondition },
      {
        $lookup: {
          from: "otpmobiles",
          localField: "studentId",
          foreignField: "_id",
          as: "studentData",
        },
      },
      { $unwind: { path: "$studentData", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "universities",
          localField: "collegeId",
          foreignField: "_id",
          as: "collegeData",
        },
      },
      { $unwind: { path: "$collegeData", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "coursetypes",
          localField: "courseId",
          foreignField: "_id",
          as: "courseData",
        },
      },
      { $unwind: { path: "$courseData", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 1,
          // mobileNumber: "$studentData.mobileNumber",
          email: "$studentData.email",
          userName: "$studentData.userName",
          collegeName: "$collegeData.Name",
          branchName: 1,
          status: 1,
          applicationDate: 1,
          courseName: {
            $cond: {
              if: { $ifNull: ["$courseName", false] },
              then: "$courseName",
              else: "$courseData.courseType",
            },
          },
        },
      },
    ];

    if (searchPipeline.length > 0) {
      aggregationPipeline.push(...searchPipeline);
    }

    // Get total count for pagination
    const countPipeline = [...aggregationPipeline];
    countPipeline.push({ $count: "totalCount" });

    // Execute count query
    const countResult = await Application.aggregate(countPipeline);
    const totalItems = countResult.length > 0 ? countResult[0].totalCount : 0;

    // Add pagination to main pipeline
    aggregationPipeline.push({ $skip: skip }, { $limit: parseInt(pageSize) });

    // Execute main query
    const applications = await Application.aggregate(aggregationPipeline);

    // Prepare pagination info
    const pagination = {
      currentPage: parseInt(page),
      pageSize: parseInt(pageSize),
      totalItems: totalItems,
      totalPages: Math.ceil(totalItems / pageSize),
    };

    return successHandler(
      res,
      applications,
      "Data Fetched Successfully",
      200,
      "Success",
      pagination,
    );
  } catch (error) {
    next(error);
  }
};

const promoteStudent = async (req, res, next) => {
  try {
    const { studentId, newSemester, newYear } = req.body;

    const { collegeId, role } = req.user;

    if (role !== "college_admin") {
      return errorHandler(res, "only College admin promote the students");
    }

    // Input validation
    if (!studentId || !newSemester) {
      return errorHandler(res, "Student ID and new semester are required", 400);
    }

    const getStudentDetails = await StudentAdmission.findOne({
      _id: studentId,
    }).lean();

    console.log(getStudentDetails);

    if (!getStudentDetails) {
      return errorHandler(res, "StudentDetails Not Found");
    }

    // Check if the student exists in education details
    const studentEducation = await educationDetails.findOne({
      userId: getStudentDetails.userId,
    });

    if (!studentEducation) {
      return errorHandler(res, "Student education details not found", 404);
    }

    // Create update object
    const updateData = {
      "currentEducation.current_semister": newSemester,
    };

    // Only update enrollment year if provided
    if (newYear) {
      updateData["currentEducation.current_year"] = newYear;
    }

    const updatedEducation = await educationDetails.findOneAndUpdate(
      { userId: getStudentDetails.userId },
      { $set: updateData },
      { new: true },
    );

    if (!updatedEducation) {
      return errorHandler(
        res,
        "Failed to update student education details",
        500,
      );
    }

    // Find the student for notification
    const student = await StudentAdmission.findOne({ userId: studentId });

    // Send notification if FCM token is available
    if (
      student &&
      student.fcmToken &&
      updatedEducation?.currentEducation?.current_semister === "3rd"
    ) {
      await sendNotification(
        student.fcmToken,
        "Academic Promotion",
        `You have been promoted to ${newSemester} semester.`,
      );
    }

    return successHandler(res, {
      message: "Student promoted successfully",
      data: updatedEducation,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createApplication,
  getstudentapplications,
  studentapplicationsbasedonCollege,
  savefcm,
  acceptorRejectApplication,
  getapplicationDetails,
  exportExcelCollegeApplications,
  studentapplicationsbasedonCollegeOptimized,
  appliedCourseFilters,
  allStudentsApplications1,
  promoteStudent,
  // exportExcelCollegeApplications1
};
