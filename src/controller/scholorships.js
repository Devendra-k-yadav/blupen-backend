// scholarshipController.js
const Scholarship = require("../model/ScholarshipSchema");
const mongoose = require("mongoose");

const createScholarship = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const {
      student_id,
      college_id,
      course_id,
      branch_id,
      studentadmission_id,
      year_of_study,
      scholarship_type,
      amount,
      remark,
    } = req.body;

    
    const newScholarship = new Scholarship({
      student_id,
      college_id,
      course_id,
      branch_id,
      studentadmission_id,
      year_of_study,
      scholarship_type,
      amount,
      applied_date: new Date(),
      remark: remark || "",
    });

    await newScholarship.save();

    res.status(201).json({
      success: true,
      message: "Scholarship application submitted successfully",
      data: newScholarship,
    });
  } catch (error) {
    console.error("Error creating scholarship application:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

/**
 * Get all scholarships (with optional filters)
 * @route GET /api/scholarships
 * @access Private (Admin or College Admin)
 */
const getAllScholarships = async (req, res) => {
  try {
    const {
      college_id,
      student_id,
      approval_status,
      payment_status,
      scholarship_type,
      year_of_study,
    } = req.query;

    // Build filter object based on query parameters
    const filter = {};

    if (college_id) filter.college_id = college_id;
    if (student_id) filter.student_id = student_id;
    if (approval_status) filter.approval_status = approval_status;
    if (payment_status) filter.payment_status = payment_status;
    if (scholarship_type) filter.scholarship_type = scholarship_type;
    if (year_of_study) filter.year_of_study = parseInt(year_of_study);

    // Find scholarships with populated references
    const scholarships = await Scholarship.find(filter)
      .populate("student_id", "name email phone")
      .populate("college_id", "name location")
      .populate("course_id", "name duration")
      .populate("branch_id", "name")
      .populate("studentadmission_id")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: scholarships.length,
      data: scholarships,
    });
  } catch (error) {
    console.error("Error fetching scholarships:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

/**
 * Get scholarship by ID
 * @route GET /api/scholarships/:id
 * @access Private
 */
exports.getScholarshipById = async (req, res) => {
  try {
    const scholarshipId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(scholarshipId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid scholarship ID format",
      });
    }

    const scholarship = await Scholarship.findById(scholarshipId)
      .populate("student_id", "name email phone")
      .populate("college_id", "name location")
      .populate("course_id", "name duration")
      .populate("branch_id", "name")
      .populate("studentadmission_id");

    if (!scholarship) {
      return res.status(404).json({
        success: false,
        message: "Scholarship not found",
      });
    }

    res.status(200).json({
      success: true,
      data: scholarship,
    });
  } catch (error) {
    console.error("Error fetching scholarship:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

/**
 * Get scholarships for a specific student
 * @route GET /api/scholarships/student/:studentId
 * @access Private (Student)
 */
exports.getStudentScholarships = async (req, res) => {
  try {
    const studentId = req.params.studentId;

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID format",
      });
    }

    const scholarships = await Scholarship.find({ student_id: studentId })
      .populate("college_id", "name location")
      .populate("course_id", "name duration")
      .populate("branch_id", "name")
      .populate("studentadmission_id")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: scholarships.length,
      data: scholarships,
    });
  } catch (error) {
    console.error("Error fetching student scholarships:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

/**
 * Update scholarship approval status
 * @route PUT /api/scholarships/:id/status
 * @access Private (Admin or College Admin)
 */
const updateScholarshipStatus = async (req, res) => {
  try {
    const { approval_status, remark } = req.body;
    const scholarshipId = req.params.id;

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

/**
 * Update scholarship payment status
 * @route PUT /api/scholarships/:id/payment
 * @access Private (Admin or Finance Admin)
 */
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
  createScholarship,
  getAllScholarships,
  updateScholarshipStatus,
  updatePaymentStatus,
};
