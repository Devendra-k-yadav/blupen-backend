const Application = require("../../model/applicationSchema");
const Scholarship = require("../../model/ScholarshipSchema");
const Student = require("../../model/academicinformation");
const Sdnt = require("../../model/profileinfo");
const { successHandler, errorHandler } = require("../../utils/utils");

const allstudents = async (req, res, next) => {
  try {
    const { collegeId } = req.user;

    const studentApplications = await Application.find({
      collegeId: collegeId,
    }).populate("studentId");

    successHandler(res, studentApplications);
  } catch (error) {
    next(error);
  }
};

const getstudentDetails = async (req, res, next) => {
  try {
    const { userId } = req.user;
    if (!userId) {
      return errorHandler(res, "User Id is required");
    }
    const studentData = await Student.findOne({ userId: userId })
      .populate("currentEducation.courseType")
      .populate("currentEducation.stream");
    const stddata = await Sdnt.findOne({ userId: userId });
    // return successHandler(res, studentData);

    if (!studentData) {
      return errorHandler(res, "Student Details Not Found");
    }
    if (!studentData?.currentEducation) {
      return errorHandler(res, "You are Not Eligible");
    }
    const semister = parseInt(
      studentData?.currentEducation?.current_semister?.split("")[0]
    );
    // if (semister < 3) {
    //   return errorHandler(res, "You are Not Eligible");
    // }
    const checkApplication = await Application.findOne({studentId: userId}).lean()

    if(checkApplication.applicationDate){
      const applicationDate = new Date(checkApplication.applicationDate);
      const today = new Date();

      // Add 1 year to the application date
      const oneYearAfterApplication = new Date(applicationDate);
      oneYearAfterApplication.setFullYear(oneYearAfterApplication.getFullYear() + 1);

      if (today < oneYearAfterApplication) {
        return errorHandler(
          res,
          "You are not eligible to apply. You can apply only after 1 year from your last application date."
        );
      }
    }
    const response = {
      student_id: studentData?.userId,
      fullName: stddata?.fullName,
      courseName: studentData?.currentEducation?.courseType?.courseType,
      courseName: studentData?.currentEducation?.stream?.branchName,
      current_semister:studentData?.currentEducation?.current_semister
    };

    return successHandler(res, response);
  } catch (error) {
    next(error);
  }
};

const createScholorship = async (req, res, next) => {
  try {
    const { student_id, college_id, course_id, year_of_study, remarks } =
      req.body;

    const { userId } = req.user;

    

    const isExistScholorship = await Scholarship.findOne({student_id:userId})
    if(isExistScholorship){
      return errorHandler(res,"You already applied for scholorship")
    }

   
    const studenteducationdata = await Student.findOne({ userId: userId }).lean()
    const studentData = await Sdnt.findOne({ userId: userId }).lean()

    const semister = parseInt(
      studenteducationdata?.currentEducation?.current_semister?.split("")[0]
    );

    const checkApplication = await Application.findOne({studentId: userId}).lean()

    if(checkApplication.applicationDate){
      const applicationDate = new Date(checkApplication.applicationDate);
      const today = new Date();

      // Add 1 year to the application date
      const oneYearAfterApplication = new Date(applicationDate);
      oneYearAfterApplication.setFullYear(oneYearAfterApplication.getFullYear() + 1);

      if (today < oneYearAfterApplication) {
        return errorHandler(
          res,
          "You are not eligible to apply. You can apply only after 1 year from your last application date."
        );
      }
    }

    // if (semister < 3) {
    //  return errorHandler(
    //     res,
    //     "At least 2 years of study are required to apply for the scholarship."
    //   );
    // }
    const response = {
      ...studenteducationdata,
      ...studentData
    }

    // console.log(studenteducationdata,studentData)
    
    const scholorships = new Scholarship({
      student_id:response.userId,
      college_id:response.currentEducation?.instituteName,
      course_id:response.currentEducation?.courseType,
      year_of_study:year_of_study,
      branch_id:response.currentEducation?.stream,
      applied_date: new Date(),
      eligibility_status: "Pending",
      studentadmission_id:studentData?._id,
      // scholarship_amount: 45000,
      // approved_amount: 0.0,
      approval_status: "Pending",
      remarks: remarks || "",
    });
    await scholorships.save();
   
    successHandler(
      res,
      scholorships,
      "You successfully applied for the scholarship.",
      201
    );
  } catch (error) {
    next(error);
  }
};

const getallscholorships = async (req, res, next) => {
  try {
    const { collegeId } = req.user;
    const {
      searchQuery,
      applicationStatus,
      course,
      page = 1,
      limit = 10,
    } = req.body;
    console.log(req.body);

    // Convert page and limit to numbers and ensure they're valid
    const currentPage = parseInt(page, 10) || 1;
    const pageSize = parseInt(limit, 10) || 10;

    // Start with base query for college ID
    let query = { college_id: collegeId };

    // Add application status filter if provided
    if (applicationStatus) {
      query.approval_status = applicationStatus;
    }

    // Add course filter if provided
    if (course) {
      query.course_id = course;
    }

    // Get total count of matching scholarships for pagination
    const totalItems = await Scholarship.countDocuments(query);

    // Calculate total pages
    const totalPages = Math.ceil(totalItems / pageSize);

    // Calculate skip value for pagination
    const skip = (currentPage - 1) * pageSize;

    // Get scholarships with pagination applied
    let scholarships = await Scholarship.find(query)
      .populate("studentadmission_id", "fullName")
      .populate("course_id", "courseType")
      .populate("branch_id", "branchName")
      .skip(skip)
      .limit(pageSize);

    // If there's a search query, we need a different approach since we're filtering after population
    if (searchQuery && searchQuery.trim() !== "") {
      // First, we need to get all scholarships to filter properly
      const allScholarships = await Scholarship.find(query)
        .populate("studentadmission_id", "fullName")
        .populate("course_id", "courseType")
        .populate("branch_id", "branchName");

      const trimmedQuery = searchQuery.trim().toLowerCase();
      const numericQuery = !isNaN(trimmedQuery) ? Number(trimmedQuery) : null;

      // Filter in memory after populating
      const filteredScholarships = allScholarships.filter((scholarship) => {
        // Check student name
        const studentNameMatch = scholarship.studentadmission_id?.fullName
          ?.toLowerCase()
          .includes(trimmedQuery);

        // Check course type
        const courseTypeMatch = scholarship.course_id?.courseType
          ?.toLowerCase()
          .includes(trimmedQuery);

        // Check branch name
        const branchNameMatch = scholarship.branch_id?.branchName
          ?.toLowerCase()
          .includes(trimmedQuery);

        // Check year of study
        const yearMatch =
          numericQuery !== null && scholarship.year_of_study === numericQuery;

        // Check approval status
        const approvalStatusMatch = scholarship.approval_status
          ?.toLowerCase()
          .includes(trimmedQuery);

        // Check payment status
        const paymentStatusMatch = scholarship.payment_status
          ?.toLowerCase()
          .includes(trimmedQuery);

        // Return true if any condition matches
        return (
          studentNameMatch ||
          courseTypeMatch ||
          branchNameMatch ||
          yearMatch ||
          approvalStatusMatch ||
          paymentStatusMatch
        );
      });

      // Calculate new pagination values for the filtered results
      const newTotalItems = filteredScholarships.length;
      const newTotalPages = Math.ceil(newTotalItems / pageSize);

      // Apply manual pagination to filtered results
      scholarships = filteredScholarships.slice(skip, skip + pageSize);

      // Update pagination values
      const pagination = {
        currentPage,
        pageSize,
        totalItems: newTotalItems,
        totalPages: newTotalPages,
      };

      // Format the response
      const responsedata = scholarships.map((each) => ({
        _id: each._id,
        courseName: each.course_id?.courseType,
        branchname: each.branch_id?.branchName,
        studentName: each.studentadmission_id?.fullName,
        year_of_study: each.year_of_study,
        applied_date: each.applied_date,
        approval_status: each.approval_status,
        payment_status: each.payment_status,
      }));

      return successHandler(
        res,
        responsedata,
        "Data Fetched Successfully",
        200,
        "Success",
        pagination
      );
    }

    // For non-search queries, use standard pagination
    const pagination = {
      currentPage,
      pageSize,
      totalItems,
      totalPages,
    };

    // Format the response
    const responsedata = scholarships.map((each) => ({
      _id: each._id,
      courseName: each.course_id?.courseType,
      branchname: each.branch_id?.branchName,
      studentName: each.studentadmission_id?.fullName,
      year_of_study: each.year_of_study,
      applied_date: each.applied_date,
      approval_status: each.approval_status,
      payment_status: each.payment_status,
    }));

    successHandler(
      res,
      responsedata,
      "Data Fetched Successfully",
      200,
      "Success",
      pagination
    );
  } catch (error) {
    console.error("Error in getallscholorships:", error);
    next(error);
  }
};

const scholorshipdetails = async (req, res, next) => {
  try {
    const { scholorshipId } = req.body;

    if (!scholorshipId) {
      return errorHandler(res, "Invalid scholorship ");
    }

    const scholarshipDetails = await Scholarship.findById(scholorshipId)
      .populate({
        path: "studentadmission_id",
        select: {
          fullName: 1,
          dateOfBirth: 1,
          gender: 1,
          mobileNumber: 1,
          email: 1,
          lastQualification: 1,
          collegeName: 1,
        },
      })
      .populate({
        path: "course_id",
        select: {
          courseType: 1,
          courseName: 1,
        },
      })
      .populate({
        path: "branch_id",
        select: {
          branchName: 1,
        },
      })
      .select({
        scholarship_type: 1,
        amount: 1,
        approval_status: 1,
        payment_status: 1,
        applied_date: 1,
        approval_date: 1,
        payment_method: 1,
        payment_date: 1,
      })
      .lean();

    if (!scholarshipDetails) {
      return errorHandler(res, "Faculty not found");
    }

    const responsedata = {
      courseName: scholarshipDetails?.course_id?.courseType,
      branchName: scholarshipDetails?.branch_id?.branchName,
      studentDetails: {
        fullName: scholarshipDetails?.studentadmission_id?.fullName,
        dateOfBirth: scholarshipDetails?.studentadmission_id?.dateOfBirth,
        gender: scholarshipDetails?.studentadmission_id?.gender,
        mobileNumber: scholarshipDetails?.studentadmission_id?.mobileNumber,
      },
      scholarship_type: scholarshipDetails.scholarship_type,
      amount: scholarshipDetails.amount,
      approval_status: scholarshipDetails.approval_status,
      payment_status: scholarshipDetails.payment_status,
      applied_date: scholarshipDetails.applied_date,
      approval_date: scholarshipDetails.approval_date,
      payment_method: scholarshipDetails.payment_method,
      payment_date: scholarshipDetails.payment_date,
    };

    successHandler(res, responsedata);
  } catch (error) {
    next(error);
  }
};

const updateScholarshipStatus = async (req, res) => {
  try {
    const { approval_status, remark,scholarshipId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(scholarshipId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid scholarship ID format",
      });
    }

    // Validate approval status
    const validStatuses = ["Approved", "Pending", "Rejected"];
    if (!validStatuses.includes(approval_status)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid approval status. Must be Approved, Pending, or Rejected",
      });
    }

    const updateData = {
      approval_status,
      remark: remark || "",
    };

    // Add approval date if the status is being set to Approved
    if (approval_status === "Approved") {
      updateData.approval_date = new Date();
    }

    const scholarship = await Scholarship.findByIdAndUpdate(
      scholarshipId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!scholarship) {
      return res.status(404).json({
        success: false,
        message: "Scholarship not found",
      });
    }

    res.status(200).json({
      success: true,
      message: `Scholarship ${approval_status.toLowerCase()} successfully`,
      data: scholarship,
    });
  } catch (error) {
    console.error("Error updating scholarship status:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};


const updatePaymentStatus = async (req, res) => {
  try {
    const { payment_status, payment_method, scholarship_gateway_id } = req.body;
    const scholarshipId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(scholarshipId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid scholarship ID format",
      });
    }

    // Validate payment status
    const validPaymentStatuses = ["Paid", "Pending"];
    if (!validPaymentStatuses.includes(payment_status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status. Must be Paid or Pending",
      });
    }

    // Validate payment method if payment status is Paid
    if (payment_status === "Paid") {
      const validPaymentMethods = ["Bank Transfer", "Voucher", "Check"];
      if (!validPaymentMethods.includes(payment_method)) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid payment method. Must be Bank Transfer, Voucher, or Check",
        });
      }
    }

    const updateData = {
      payment_status,
      payment_method,
    };

    // Add payment date and gateway ID if the status is being set to Paid
    if (payment_status === "Paid") {
      updateData.payment_date = new Date();
      if (scholarship_gateway_id) {
        updateData.scholarship_gateway_id = scholarship_gateway_id;
      }
    }

    const scholarship = await Scholarship.findByIdAndUpdate(
      scholarshipId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!scholarship) {
      return res.status(404).json({
        success: false,
        message: "Scholarship not found",
      });
    }

    res.status(200).json({
      success: true,
      message: `Scholarship payment status updated to ${payment_status.toLowerCase()}`,
      data: scholarship,
    });
  } catch (error) {
    console.error("Error updating scholarship payment status:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  allstudents,
  createScholorship,
  getallscholorships,
  scholorshipdetails,
  getstudentDetails,
  updateScholarshipStatus
};
