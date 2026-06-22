const { uploadToS3 } = require("../../helper/uploadHelpers");
const coborrower = require("../../model/coborrower");
const StudentLoan = require("../../model/loanschema");
const Payments = require("../../model/paymentmodel");
const { errorHandler } = require("../../utils/utils");

const createStudentLoan = async (req, res) => {
  try {
    const coBorrowerDetailsRaw = req.body.coBorrowerDetails;
    let coBorrowerDetails = {};

    console.log(req,"requestData")

    const { userId } = req.user;

    const isAlreadyExist = await StudentLoan.findOne({ user: userId });

    if (isAlreadyExist) {
      return errorHandler(res, "You Already Applied For the Loan");
    }

    const isRegistrationFeePaid = await Payments.findOne({
      studentId: userId,
      paymentType: "registrationFee",
    });

    if (!isRegistrationFeePaid) {
      return errorHandler(res, "pay registration Fee");
    }

    try {
      coBorrowerDetails = JSON.parse(coBorrowerDetailsRaw);
    } catch (err) {
      return res.status(400).json({
        success: false,
        message: "Invalid coBorrowerDetails JSON format",
      });
    }

    let aadharCardUrl,
      panCardUrl,
      permanentAddressProofUrl,
      passportSizePhotoUrl,
      bondifiedCertificateUrl,
      incomeCerificateUrl,
      admissionLetterUrl;


    if (req.files) {
      if (req.files.aadharCard) {
        aadharCardUrl = await uploadToS3(
          req.files.aadharCard[0],
          "home/coborrower"
        );
      }
      if (req.files.panCard) {
        panCardUrl = await uploadToS3(req.files.panCard[0], "home/coborrower");
      }
      if (req.files.permanentAddressProof) {
        permanentAddressProofUrl = await uploadToS3(
          req.files.permanentAddressProof[0],
          "home/coborrower"
        );
      }
      if (req.files.passportSizePhoto) {
        passportSizePhotoUrl = await uploadToS3(
          req.files.passportSizePhoto[0],
          "home/coborrower"
        );
      }
      if (req.files.bondified_certificate) {
        bondifiedCertificateUrl = await uploadToS3(
          req.files.bondified_certificate[0],
          "home/studentloan"
        );
      }
      if (req.files.admission_letter) {
        admissionLetterUrl = await uploadToS3(
          req.files.admission_letter[0],
          "home/studentloan"
        );
      }
      if (req.files.income_cerificate) {
        incomeCerificateUrl = await uploadToS3(
          req.files.income_cerificate[0],
          "home/studentloan"
        );
      }
    }

    const coBorrowerData = {
      userId: coBorrowerDetails.userId,
      name: coBorrowerDetails.name,
      mobile: coBorrowerDetails.mobile,
      relation: coBorrowerDetails.relation,
      employmentStatus: coBorrowerDetails.employmentStatus,
      aadharCard: aadharCardUrl,
      panCard: panCardUrl,
      permanentAddressProof: permanentAddressProofUrl,
      passportSizePhoto: passportSizePhotoUrl,
    };

    // Validate required CoBorrower fields
    if (
      !coBorrowerData.name ||
      !coBorrowerData.mobile ||
      !coBorrowerData.relation ||
      !coBorrowerData.employmentStatus
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing required CoBorrower fields",
      });
    }

    // Save CoBorrower document
    const coBorrower = new coborrower(coBorrowerData);
    // await coBorrower.save();

    // Parse currentAddress and permanentAddress JSON strings
    let currentAddress = {};
    let permanentAddress = {};
    try {
      currentAddress = JSON.parse(req.body.currentAddress);
      permanentAddress = JSON.parse(req.body.permanentAddress);
    } catch (err) {
      return res.status(400).json({
        success: false,
        message: "Invalid address JSON format",
      });
    }

    const studentLoan = new StudentLoan({
      user: userId,
      fullName: req.body.fullName,
      dob: req.body.dob,
      gender: req.body.gender,
      college: req.body.college,
      course: req.body.course,
      branch: req.body.branch,
      currentAddress,
      permanentAddress,
      sameAsCurrent:
        req.body.sameAsCurrent === "true" || req.body.sameAsCurrent === true,
      education: req.body.education,
      semister: req.body.semister,
      phone: req.body.phone,
      alternatePhone: req.body.alternatePhone,
      email: req.body.email,
      bondified_certificate: bondifiedCertificateUrl,
      admission_letter: admissionLetterUrl,
      income_cerificate: incomeCerificateUrl,
      coBorrowerDetails: coBorrower._id,
    });

    // await studentLoan.save();

    return res.status(201).json({
      success: true,
      message: "Student loan created successfully",
      data: studentLoan,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error creating student loan",
      error: error.message,
    });
  }
};

const getAllStudentLoans = async (req, res) => {
  try {
    const studentLoans = await StudentLoan.find()
      .populate("user", "name email")
      .populate("college", "name location")
      .populate("course", "name duration")
      .populate("branch", "name")
      .populate("education");

    res.status(200).json({
      success: true,
      count: studentLoans.length,
      data: studentLoans,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching student loan applications",
      error: error.message,
    });
  }
};

// Get a single student loan application by ID
const getStudentLoanById = async (req, res) => {
  try {
    const { id } = req.params;

    const studentLoan = await StudentLoan.findById(id)
      .populate("user", "name email")
      .populate("college", "name location")
      .populate("course", "name duration")
      .populate("branch", "name")
      .populate("education");

    if (!studentLoan) {
      return res.status(404).json({
        success: false,
        message: "Student loan application not found",
      });
    }

    res.status(200).json({
      success: true,
      data: studentLoan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching student loan application",
      error: error.message,
    });
  }
};

// Get student loan applications by user ID
const getStudentLoansByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const studentLoans = await StudentLoan.find({ user: userId })
      .populate("college", "name location")
      .populate("course", "name duration")
      .populate("branch", "name")
      .populate("education");

    res.status(200).json({
      success: true,
      count: studentLoans.length,
      data: studentLoans,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching student loan applications for this user",
      error: error.message,
    });
  }
};

// Update a student loan application
const updateStudentLoan = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Handle same address logic
    if (updateData.sameAsCurrent && updateData.currentAddress) {
      updateData.permanentAddress = updateData.currentAddress;
    }

    const updatedLoan = await StudentLoan.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).populate("user college course branch education");

    if (!updatedLoan) {
      return res.status(404).json({
        success: false,
        message: "Student loan application not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Student loan application updated successfully",
      data: updatedLoan,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Error updating student loan application",
      error: error.message,
    });
  }
};

// Delete a student loan application
const deleteStudentLoan = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedLoan = await StudentLoan.findByIdAndDelete(id);

    if (!deletedLoan) {
      return res.status(404).json({
        success: false,
        message: "Student loan application not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Student loan application deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting student loan application",
      error: error.message,
    });
  }
};

module.exports = {
  createStudentLoan,
  getAllStudentLoans,
  getStudentLoanById,
  getStudentLoansByUser,
  updateStudentLoan,
  deleteStudentLoan,
};
