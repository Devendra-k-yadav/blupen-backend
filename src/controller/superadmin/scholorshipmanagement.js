const Application = require("../../model/applicationSchema");
const Scholarship = require("../../model/ScholarshipSchema");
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

const getallscholorships = async (req, res, next) => {
  try {
    const { searchQuery, applicationStatus, course, page = 1, limit = 10 } = req.body;
    console.log(req.body);
    
    
    const currentPage = parseInt(page, 10) || 1;
    const pageSize = parseInt(limit, 10) || 10;
    
    // Start with base query for college ID
    let query = {  };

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
      .populate("college_id", "Name")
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
      const filteredScholarships = allScholarships.filter(scholarship => {
        // Check student name
        const studentNameMatch = scholarship.studentadmission_id?.fullName?.toLowerCase().includes(trimmedQuery);
        
        // Check course type
        const courseTypeMatch = scholarship.course_id?.courseType?.toLowerCase().includes(trimmedQuery);
        
        // Check branch name
        const branchNameMatch = scholarship.branch_id?.branchName?.toLowerCase().includes(trimmedQuery);
        
        // Check year of study
        const yearMatch = numericQuery !== null && scholarship.year_of_study === numericQuery;
        
        // Check approval status
        const approvalStatusMatch = scholarship.approval_status?.toLowerCase().includes(trimmedQuery);
        
        // Check payment status
        const paymentStatusMatch = scholarship.payment_status?.toLowerCase().includes(trimmedQuery);
        
        // Return true if any condition matches
        return studentNameMatch || courseTypeMatch || branchNameMatch || 
               yearMatch || approvalStatusMatch || paymentStatusMatch;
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
        totalPages: newTotalPages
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
        // collegeName:each
      }));

      return successHandler(res, responsedata, "Data Fetched Successfully", 200, "Success", pagination);
    }
    
    // For non-search queries, use standard pagination
    const pagination = {
      currentPage,
      pageSize,
      totalItems,
      totalPages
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
      collegeName:each.college_id?.Name
    }));

    successHandler(res, responsedata, "Data Fetched Successfully", 200, "Success", pagination);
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

module.exports = {
  allstudents,
  getallscholorships,
  scholorshipdetails,
};
