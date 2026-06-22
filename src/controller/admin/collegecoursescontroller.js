const Branchnames = require("../../model/branches");
const Coursetype = require("../../model/collegecourses");
const Course = require("../../model/branchdetails");
const Application = require("../../model/applicationSchema");
const { successHandler, errorHandler } = require("../../utils/utils");
const commonHelper = require("../../helper/commonHelper");
const branches = require("../../model/branches");
const { default: mongoose } = require("mongoose");
const universities = require("../../model/University");
const { uploadToS3, deleteFromS3 } = require("../../helper/uploadHelpers");

const createcollegebranchwithdetails = async (req, res, next) => {
  try {
    const {
      branchName,
      eligibility,
      courseName,
      applicationStart,
      applicationEnd,
      availableSeats,
      cutoffmarks,
      duration,
      feeDetails,
      entranceExam,
      eligibilityCriteria,
    } = req.body;

    const { collegeId } = req.user;

    let course = await Coursetype.findById({ _id: courseName });
    const isExistBranch = await branches.findOne({
      branchName: branchName,
      collegeId: collegeId,
      courseName: courseName,
    });

    if (!course) {
      return res.status(400).json({ error: "Course not found" });
    }
    if (isExistBranch) {
      return errorHandler(res, "Branch is Already created for this Course");
    }

    const createBranch = new Branchnames({
      courseName: courseName,
      collegeId: collegeId,
      branchName: branchName,
    });

    await createBranch.save();

    const existingCourse = await Course.findOne({
      collegeUserId: collegeId,
      coursename: courseName,
    });
    console.log(existingCourse, "exist");

    if (existingCourse) {
      existingCourse.branches.push({
        branchName: createBranch._id,
        eligibility,
        applicationDetails: {
          applicationStart,
          applicationEnd,
        },
        availableSeats,
        cutoffmarks,
        feeDetails: {
          general: feeDetails.general,
          obc: feeDetails.obc,
          sc_st: feeDetails.sc_st,
        },
        entranceExam,
        eligibilityCriteria,
        duration,
      });

      await existingCourse.save();

      return successHandler(
        res,
        existingCourse,
        "Branch created successfully",
        201
      );
    }

    const newCourse = new Course({
      collegeUserId: collegeId,
      coursename: courseName,

      branches: [
        {
          branchName: createBranch._id,
          eligibility,
          applicationDetails: {
            applicationStart,
            applicationEnd,
          },
          availableSeats,
          cutoffmarks,
          feeDetails: {
            general: feeDetails.general,
            obc: feeDetails.obc,
            sc_st: feeDetails.sc_st,
          },
          entranceExam,
          eligibilityCriteria,
          duration,
        },
      ],
    });

    await newCourse.save();

    successHandler(res, newCourse, "Branch created successfully", 201);
  } catch (error) {
    console.error(error.message);
    next(error);
  }
};

const updateCollegeAverageFee = async (collegeId) => {
  const result = await Course.aggregate([
    { $match: { collegeUserId: new mongoose.Types.ObjectId(collegeId) } },
    { $unwind: "$feeDetails.general" },
    { $match: { "feeDetails.general.semester": "1st" } },
    {
      $project: {
        firstYearFee: {
          $add: [
            "$feeDetails.general.tuitionFee",
            "$feeDetails.general.hostelFee",
            "$feeDetails.general.miscellaneousFee",
          ],
        },
      },
    },
    {
      $group: {
        _id: null,
        averageFirstYearFee: { $avg: "$firstYearFee" },
        totalBranches: { $sum: 1 }, // helpful for debugging
      },
    },
  ]);

  const averageFee = result.length > 0 ? Math.round(result[0].averageFirstYearFee) : 0;

  await universities.findByIdAndUpdate(
    collegeId,
    { fees: averageFee },
    { new: true }
  );

  return averageFee; // return so the caller can use/log it if needed
};

const validateCourseAndBranch = (
  courseType,
  branchName,
  eligibility = null,
) => {
  if (!courseType || !branchName) {
    return {
      isValid: false,
      errorMessage: "Course type and branch name are required",
    };
  }

  const normalizedBranch = branchName.trim();

  // ────────────────────────────────────────────────────────────────
  // Engineering / Technical Courses (strict branch name rules)
  // ────────────────────────────────────────────────────────────────
  if (courseType === "BTECH" || courseType === "BE") {
    const allowedEngineeringBranches = [
      "COMPUTER SCIENCE AND ENGINEERING",
      "COMPUTER SCIENCE",
      "CSE",
      "INFORMATION TECHNOLOGY",
      "IT",
      "ARTIFICIAL INTELLIGENCE AND MACHINE LEARNING",
      "AI & ML",
      "AI-ML",
      "DATA SCIENCE",
      "CYBER SECURITY",
      "ELECTRONICS AND COMMUNICATION ENGINEERING",
      "ECE",
      "ELECTRICAL AND ELECTRONICS ENGINEERING",
      "EEE",
      "MECHANICAL ENGINEERING",
      "CIVIL ENGINEERING",
      "AERONAUTICAL ENGINEERING",
      "BIOTECHNOLOGY",
      "CHEMICAL ENGINEERING",
      "AUTOMOBILE ENGINEERING",
    ];

    const isValidBranch = allowedEngineeringBranches.some(
      (allowed) => allowed === normalizedBranch,
    );

    if (!isValidBranch) {
      return {
        isValid: false,
        errorMessage:
          `Invalid branch "${branchName}" for B.Tech/B.E. ` +
          `Allowed: ${allowedEngineeringBranches.slice(0, 8).join(", ")}... (and more)`,
      };
    }

    // if (eligibility !== null && eligibility < 45) {
    //   return {
    //     isValid: false,
    //     errorMessage:
    //       "For B.Tech/B.E, minimum eligibility percentage should be at least 45%",
    //   };
    // }

    return { isValid: true, errorMessage: null };
  }

  // ────────────────────────────────────────────────────────────────
  // Management / Commerce UG (BBA, BCA, B.Com, B.A)
  // ────────────────────────────────────────────────────────────────
  if (["BBA", "BCA", "BCOM", "BA", "BSC"].includes(courseType)) {
    // Usually more flexible — allow most names, or enforce prefix/specialization
    // Example: for BBA → allow "Finance", "Marketing", "HR", "Aviation", etc.
    // You can make it strict if you want

    // For now — very relaxed (you can tighten later)
    if (normalizedBranch.length < 3) {
      return {
        isValid: false,
        errorMessage: `Branch name for ${courseType} must be at least 3 characters long`,
      };
    }

    // Optional: BBA-specific example
    if (courseType === "BBA") {
      const commonBBA = [
       "FINANCE",
        "MARKETING",
        "HUMAN RESOURCE",
        "HR",
        "INTERNATIONAL BUSINESS",
        "AVIATION",
        "LOGISTICS"
      ];
      // If you want strict → uncomment
      // if (!commonBBA.some(b => normalizedBranch.includes(b))) {
      //   return { isValid: false, errorMessage: "Invalid BBA specialization" };
      // }
    }

    return { isValid: true, errorMessage: null };
  }

  // ────────────────────────────────────────────────────────────────
  // MBA / PGDM / Management PG
  // ────────────────────────────────────────────────────────────────
  if (["MBA_PGDM", "MBA_PGPM", "PGDM"].includes(courseType)) {
    const commonMBASpecializations = [
      "FINANCE",
      "MARKETING",
      "HUMAN RESOURCE",
      "HR",
      "OPERATIONS",
      "BUSINESS ANALYTICS",
      "INTERNATIONAL BUSINESS",
      "PGPM",
      "GLOBAL",
      "HYBRID",
    ];

    // Optional: enforce common names
    // if (!commonMBASpecializations.some(s => normalizedBranch.includes(s))) {
    //   return { isValid: false, errorMessage: "Unrecognized MBA/PGDM specialization" };
    // }

    if (eligibility !== null && eligibility < 50) {
      return {
        isValid: false,
        errorMessage:
          "For MBA/PGDM, minimum eligibility is usually 50% in graduation",
      };
    }

    return { isValid: true, errorMessage: null };
  }

  // ────────────────────────────────────────────────────────────────
  // Law
  // ────────────────────────────────────────────────────────────────
  if (["LAW", "LLB", "BA_LLB", "BBA_LLB", "LLM"].includes(courseType)) {
    const commonLawBranches = [
      "BA LLB",
      "BBA LLB",
      "LLB",
      "LLM",
      "CORPORATE LAW",
      "CRIMINAL LAW",
    ];

    // Optional strict check
    // if (!commonLawBranches.some(l => normalizedBranch.includes(l))) {
    //   return { isValid: false, errorMessage: "Invalid law branch/specialization" };
    // }

    return { isValid: true, errorMessage: null };
  }

  // ────────────────────────────────────────────────────────────────
  // PG Courses (MSc, MCom, MA)
  // ────────────────────────────────────────────────────────────────
  if (["MSC", "MCOM", "MA"].includes(courseType)) {
    // Usually department/subject name
    if (normalizedBranch.length < 4) {
      return {
        isValid: false,
        errorMessage: `Branch/subject name for ${courseType} should be meaningful`,
      };
    }
    return { isValid: true, errorMessage: null };
  }

  return { isValid: true, errorMessage: null };
};

const createBranchWithDetails = async (req, res, next) => {
  try {
    const {
      branchName,               
      eligibility,
      coursename,                 
      applicationStart,
      applicationEnd,
      availableSeats,
      cutoffmarks,
      duration,
      feeDetails,               
      entranceExam,
      eligibilityCriteria,
      registrationfee = 0,      
      totalfee,                 
      eligibilityAndValidation, 
    } = req.body;

    const { collegeId } = req.user;

    console.log(branchName,coursename,applicationStart,applicationEnd, "requestbody");
    if (!branchName || !coursename || !applicationStart || !applicationEnd) {
      return errorHandler(res, "Missing required fields: branchName, coursename, application dates", 400);
    }

    if (!mongoose.Types.ObjectId.isValid(coursename)) {
      return errorHandler(res, "Invalid coursename format", 400);
    }

    if (!feeDetails || !feeDetails.general || !Array.isArray(feeDetails.general)) {
      return errorHandler(res, "feeDetails.general must be a non-empty array", 400);
    }

    const course = await Coursetype.findById(coursename);
    if (!course) {
      return errorHandler(res, "Course type not found", 404);
    }
    const courseType = course.courseType;

    const validationResult = validateCourseAndBranch(courseType, branchName, eligibility);

    if (!validationResult.isValid) {
        return errorHandler(res, validationResult.errorMessage, 400);
    }

    // ─── 3. Check for duplicate branch under same college + course ──────────
    const existingBranch = await Branchnames.findOne({
      branchName,
      collegeId,
      courseName: coursename,
    });

    if (existingBranch) {
      return errorHandler(res, `Branch "${branchName}" already exists for this course in your college`, 409);
    }

    const newBranch = new Branchnames({
      courseName: coursename,
      collegeId,
      branchName,
    });

    await newBranch.save();


    let calculatedTotalFee = 0;

    if (feeDetails.general?.length > 0) {
      calculatedTotalFee = feeDetails.general.reduce((sum, sem) => {
        return (
          sum +
          (sem.tuitionFee || 0) +
          (sem.hostelFee || 0) +
          (sem.miscellaneousFee || 0) +
          (sem.examFee || 0) +
          (sem.admissionFee || 0)
        );
      }, 0);
    }

    const finalTotalFee = totalfee || calculatedTotalFee;

    // ─── 6. Create the main Course (Branch details) document ────────────────
    const newBranchDetails = new Course({
      collegeUserId: collegeId,
      branchName: newBranch._id,
      eligibility: eligibility || 50,
      applicationDetails: {
        applicationStart,
        applicationEnd,
      },
      availableSeats: availableSeats || 60,
      cutoffmarks: cutoffmarks || 0,
      duration: duration,
      totalfee: finalTotalFee,
      registrationfee: registrationfee || 0,
      feeDetails: {
        general: feeDetails.general || [],
        obc: feeDetails.obc || [],
        sc_st: feeDetails.sc_st || [], // fallback
      },
      entranceExam: entranceExam || "NONE",
      eligibilityCriteria: eligibilityCriteria || "As per university norms",
      eligibilityAndValidation: {
        courseType: courseType,
        degreeStream: branchName,
        minimumPercentage: eligibility,
        ...eligibilityAndValidation
      } || {
        courseType: course.courseType, 
      },
      coursename: coursename,
    });

    await newBranchDetails.save();

    
    await updateCollegeAverageFee(collegeId);
    
    successHandler(
      res,
      newBranchDetails,
      "Branch and details created successfully",
      201
    );

  } catch (error) {
    console.error("Error creating branch:", error);
    if (error.code === 11000) {
      return errorHandler(res, "Duplicate branch detected", 409);
    }
    next(error);
  }
};

const createCourse = async (req, res, next) => {
  try {
    const { course, requiredDocuments } = req.body;
    const { collegeId } = req.user;
    const courseLogoImage = req.file;
    let courseLogo = "";

    if (!course || !collegeId) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const isExistcourse = await Coursetype.findOne({
      courseType: course,
      collegeUserId: collegeId,
    });

    if (isExistcourse) {
      return errorHandler(res, "Course is already exists");
    }

    if(courseLogoImage){
      const result = await uploadToS3(courseLogoImage);
      if(result){
        courseLogo = result;
      } else {
        return errorHandler(res, "Error uploading course logo", 500);
      }
    }

    const newCourseType = new Coursetype({
      courseType: course,
      courseLogo,
      collegeUserId: collegeId,
      requiredDocuments: requiredDocuments || [],
    });

    const savedCourseType = await newCourseType.save();

    successHandler(
      res,
      savedCourseType,
      "Course type created successfully",
      201
    );
  } catch (error) {
    next(error);
  }
};

const updateCourse = async (req, res, next) => {
  try {
    const { id: courseId } = req.params; // or however you're getting the course ID
    const { course, requiredDocuments } = req.body;
    const { collegeId } = req.user;
    const courseLogoImage = req.file;

    // Find existing course
    const existingCourse = await Coursetype.findOne({
      _id: courseId,
      collegeUserId: collegeId,
    });

    if (!existingCourse) {
      return errorHandler(res, "Course not found", 404);
    }

    // Check if new course type already exists (if they're changing the course type)
    if (course && course !== existingCourse.courseType) {
      const isDuplicate = await Coursetype.findOne({
        courseType: course,
        collegeUserId: collegeId,
        _id: { $ne: courseId },
      });

      if (isDuplicate) {
        return errorHandler(res, "Course type already exists");
      }
    }

    // Handle course logo update
    let courseLogo = existingCourse.courseLogo;
    if (courseLogoImage) {
      // Delete old logo from S3 if it exists
      if (existingCourse.courseLogo) {
        try {
          await deleteFromS3(existingCourse.courseLogo); // You need to implement this function
        } catch (error) {
          console.error("Error deleting old course logo:", error);
          // Continue even if delete fails
        }
      }

      // Upload new logo
      const result = await uploadToS3(courseLogoImage);
      if (result) {
        courseLogo = result;
      } else {
        return errorHandler(res, "Error uploading course logo", 500);
      }
    }

    // Update the course
    const updateData = {
      courseLogo,
    };

    if (course) updateData.courseType = course;
    if (requiredDocuments !== undefined)
      updateData.requiredDocuments = requiredDocuments;

    const updatedCourse = await Coursetype.findByIdAndUpdate(
      courseId,
      updateData,
      { new: true, runValidators: true },
    );

    successHandler(res, updatedCourse, "Course updated successfully", 200);
  } catch (error) {
    next(error);
  }
};

const deleteCourse = async (req, res, next) => {
  try {
    const { id: courseId } = req.params;
    const { collegeId } = req.user;

    const existingCourse = await Coursetype.findOne({
      _id: courseId,
      collegeUserId: collegeId,
    });

    if (!existingCourse) {
      return errorHandler(res, "Course not found", 404);
    }

    // Check if any applications are associated with this course
    const applicationCount = await Application.countDocuments({
      courseId: courseId,
    });

    if (applicationCount > 0) {
      return errorHandler(
        res,
        `Cannot delete course. ${applicationCount} application(s) are associated with this course.`,
        400,
      );
    }

    // Delete course logo from S3 if it exists
    if (existingCourse.courseLogo) {
      try {
        await deleteFromS3(existingCourse.courseLogo);
      } catch (error) {
        console.error("Error deleting course logo from S3:", error);
        // Continue with course deletion even if S3 delete fails
      }
    }

    // Delete the course
    await Coursetype.findByIdAndDelete(courseId);

    successHandler(res, null, "Course deleted successfully", 200);
  } catch (error) {
    next(error);
  }
};

const collegeCouses = async (req, res, next) => {
  try {
    const { collegeId } = req.user;
    console.log(collegeId);
    if (!collegeId) {
      errorHandler(res, "College Id is Required");
    }
    const query = {};
    if (collegeId) {
      query.collegeUserId = collegeId;
    }
    const options = {
      select: "courseType courseLogo",
    };
    const getAllCourseDetails = await commonHelper.find(
      Coursetype,
      query,
      options
    );

    successHandler(res, getAllCourseDetails?.data);
  } catch (error) {
    next(error);
  }
};

const collegeCoursesWithBranches = async (req, res, next) => {
  try {
    const { collegeId } = req.user;
    const { coursename } = req.body;
    if (!collegeId) {
      errorHandler(res, "College Id is Required");
    }

    const query = {};

    if (collegeId) {
      query.collegeUserId = collegeId;
      query.coursename = coursename;
    }

    const getallBranchesDetails = await commonHelper.find(Course, query, {
      populate: [
        {
          path: "branches.branchName",
          select: "branchName",
        },
        {
          path: "coursename",
          select: "courseType",
        },
      ],
    });
    const query1 = {
      collegeUserId: collegeId,
      _id: coursename,
    };

    const getAllCourses = await commonHelper.find(Coursetype, query1, {});
    console.log("All courses", getAllCourses);

    console.log("Details", getallBranchesDetails);
    let responsedata;

    if (getallBranchesDetails?.data?.length > 0) {
      responsedata = getallBranchesDetails.data.map((college) => {
        console.log(college);
        college.branches = college.branches.map((branch) => {
          return {
            ...branch,
            branchName: branch.branchName.branchName,
            _id: branch.branchName._id,
          };
        });
        college.coursename = college.coursename?.courseType;
        college.courseId = coursename;
        return college;
      });
    } else {
      responsedata = getAllCourses?.data?.map((eachcourse) => {
        const { courseLogo, ...courseWithoutLogo } = eachcourse;
        return {
          ...courseWithoutLogo,
          courseId: eachcourse?._id,
          branches: [],
        };
      });
    }

    successHandler(res, responsedata);
  } catch (error) {
    next(error);
  }
};

const updateBranch = async (req, res, next) => {
  try {
    const {
      branchName,
      eligibility,
      applicationDetails,
      availableSeats,
      cutoffmarks,
      duration,
      totalfee,
      registrationfee,
      feeDetails,
      entranceExam,
      eligibilityCriteria,
      coursename,
      branchId,
    } = req.body;

    if (!branchId) {
      return errorHandler(res, "Branch Id is Required");
    }

    // Find the course before updating
    const currentCourse = await Course.findById(branchId);
    if (!currentCourse) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const updateData = {};

    // Only add fields that are present in the request body
    if (branchName) updateData.branchName = branchName;
    if (eligibility) updateData.eligibility = eligibility;
    if (applicationDetails) updateData.applicationDetails = applicationDetails;
    if (availableSeats) updateData.availableSeats = availableSeats;
    if (cutoffmarks) updateData.cutoffmarks = cutoffmarks;
    if (duration) updateData.duration = duration;
    if (totalfee) updateData.totalfee = totalfee;
    if (registrationfee) updateData.registrationfee = registrationfee;
    if (feeDetails) updateData.feeDetails = feeDetails;
    if (entranceExam) updateData.entranceExam = entranceExam;
    if (eligibilityCriteria)
      updateData.eligibilityCriteria = eligibilityCriteria;
    if (coursename) updateData.coursename = coursename;

    // Update the course with new data
    const updatedCourse = await Course.findByIdAndUpdate(
      branchId,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: "Course updated successfully",
      data: updatedCourse,
    });
  } catch (error) {
    next(error);
  }
};

const getAllCoursesWithBranches = async (req, res, next) => {
  try {
    // Get the collegeId and courseId from the request
    const { collegeId } = req.user;
    const courseId = req.body.coursename;

    console.log(courseId);

    // Check if collegeId is provided
    if (!collegeId) {
      return errorHandler(res, "College Id is Required");
    }

    // Check if courseId exists
    if (!courseId) {
      return errorHandler(res, "Course Id is Required");
    }

    console.log(courseId, collegeId, "coursecollege");

    // Fetch course data with the given courseId and collegeId
    const courseData = await Coursetype.findOne({
      _id: courseId,
      collegeUserId: collegeId,
    });

    if (!courseData) {
      return errorHandler(res, "Course not found");
    }

    // Fetch all branches for the given courseId and collegeId
    const branchesData = await Course.find({
      coursename: courseId,
      collegeUserId: collegeId,
    }).populate("branchName");

    console.log(branchesData);

    let formattedBranches;

    // If no branches are found
    if (branchesData.length === 0) {
      formattedBranches = [];
    } else {
      formattedBranches = branchesData.map((branch) => {
        return {
          branchName: branch?.branchName?.branchName,
          eligibility: branch.eligibility,
          applicationDetails: branch.applicationDetails,
          availableSeats: branch.availableSeats,
          cutoffmarks: branch.cutoffmarks,
          duration: branch.duration,
          feeDetails: branch.feeDetails,
          entranceExam: branch.entranceExam,
          eligibilityCriteria: branch.eligibilityCriteria,
          _id: branch?.branchName?._id,
          branchDetailsId: branch?._id,
        };
      });
    }

    // Construct the final response object to match the desired format
    const response = {
      _id: courseData._id,
      collegeUserId: collegeId,
      branches: formattedBranches,
      coursename: courseData.courseType || courseId,
      __v: courseData.__v || 0,
      courseId: courseId,
    };

    // Return the formatted response
    successHandler(res, [response]);
  } catch (error) {
    next(error);
  }
};

const updateCourseBranch = async (req, res) => {
  try {
    const {
      courseId,
      branchDetailsId,
      applicationStart,
      applicationEnd,
      availableSeats,
      cutoffmarks,
      duration,
      entranceExam,
      eligibilityCriteria,
      feeDetails,
    } = req.body;

    // Validate required input
    if (!courseId || !branchDetailsId) {
      return res.status(400).json({
        success: false,
        message: "Course ID and Branch Details ID are required",
      });
    }

    // Find the course
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // Find the branch based on branchName._id
    const branchIndex = course.branches.findIndex(
      (branch) => branch.branchName?._id.toString() === branchDetailsId
    );

    if (branchIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Branch not found in this course",
      });
    }

    // Prepare update object
    const updateObject = {};

    // Helper function to add fields to update object
    const addToUpdateObject = (path, value) => {
      if (value !== undefined && value !== null) {
        updateObject[`branches.${branchIndex}.${path}`] = value;
      }
    };

    // Update application details
    addToUpdateObject("applicationDetails.applicationStart", applicationStart);
    addToUpdateObject("applicationDetails.applicationEnd", applicationEnd);

    // Update other branch details
    addToUpdateObject("availableSeats", availableSeats);
    addToUpdateObject("cutoffmarks", cutoffmarks);
    addToUpdateObject("duration", duration);
    addToUpdateObject("entranceExam", entranceExam);
    addToUpdateObject("eligibilityCriteria", eligibilityCriteria);

    // Update fee details
    if (feeDetails && typeof feeDetails === "object") {
      const feeCategories = ["general", "obc", "sc_st"];

      feeCategories.forEach((category) => {
        if (feeDetails[category]) {
          // Merge new fee details with existing
          addToUpdateObject(`feeDetails.${category}`, feeDetails[category]);
        }
      });
    }

    // Perform the update
    const updatedCourse = await Course.findByIdAndUpdate(
      courseId,
      { $set: updateObject },
      { new: true, runValidators: true }
    );

    if (!updatedCourse) {
      return res.status(500).json({
        success: false,
        message: "Failed to update branch details",
      });
    }

    // Find the updated branch
    const updatedBranch = updatedCourse.branches[branchIndex];

    res.status(200).json({
      success: true,
      message: "Branch details updated successfully",
      updatedBranch,
    });
  } catch (error) {
    console.error("Error updating course branch:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

const deletebranch = async (req, res) => {
  try {
    const { courseId, branchId } = req.body;
    const { collegeId } = req.user;

    try {
      // Delete the branch from the Branchnames collection
      const deletedBranch = await branches.findOneAndDelete({ _id: branchId });

      if (!deletedBranch) {
        return errorHandler(res, "Branch not found in Branchnames collection");
      }

      return successHandler(res, {}, "Branch Deleted Successfully");
    } catch (error) {
      // Abort transaction on error
    }
  } catch (error) {
    console.error("Error deleting branch:", error);
    return errorHandler(res, "An error occurred while deleting the branch");
  }
};

module.exports = {
  createcollegebranchwithdetails,
  collegeCouses,
  createCourse,
  updateCourse,
  deleteCourse,
  collegeCoursesWithBranches,
  updateCourseBranch,
  deletebranch,
  getAllCoursesWithBranches,
  createBranchWithDetails,
  updateBranch,
};
