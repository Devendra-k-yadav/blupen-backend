const { default: mongoose } = require("mongoose");
const Auth = require("../../model/auth");
const SystemPermission = require("../../model/systempermissions");
const UniversityDetails = require("../../model/University");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { sendOTPEmail, successHandler } = require("../../utils/utils");
const authmodel = require("../../model/auth");
const commonHelper = require("../../helper/commonHelper");

const addCollegeUser = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    if (req.user.role !== "college_admin") {
      return res.status(403).json({
        success: false,
        message: "Unauthorized: Only college_admin can register college admins",
      });
    }

    const requiredFields = ["email", "password", "role", "userName"];
    const missingFields = requiredFields.filter((field) => !req.body[field]);

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missingFields.join(", ")}`,
      });
    }

    const {
      email,
      password,
      mobileNumber,
      userName,
      role,
      selectedPermissions = [],
    } = req.body;

    const { collegeId, userId } = req.user;

    // Check if user with this email already exists
    const existingUser = await Auth.findOne({ email }).session(session);
    if (existingUser) {
      await session.abortTransaction();
      return res.status(409).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    // Get college data
    const collegeData = await Auth.findById(userId).select(
      "affiliatedUniversity"
    );

    // Check if college exists
    const collegeExists = await UniversityDetails.findById(collegeId).session(
      session
    );
    if (!collegeExists) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: "Associated college not found",
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000);

    // Create new admin user
    const newAdmin = new Auth({
      email,
      userName,
      password: hashedPassword,
      mobileNumber,
      collegeName: collegeId,
      role: role,
      adminName: "",
      otp,
      status: "approved",
      isActive: true,
      userPermissions: selectedPermissions,
      registeredBy: userId,
      affiliatedUniversity: collegeData?.affiliatedUniversity,
      createdBy: collegeData?._id,
    });

    // Save new admin
    await newAdmin.save({ session });

    // Send OTP email
    await sendOTPEmail(email, otp);

    await session.commitTransaction();

    // Response
    return res.status(201).json({
      success: true,
      message: "College admin registered successfully. Verification OTP sent.",
      data: {
        _id: newAdmin._id,
        email: newAdmin.email,
        role: newAdmin.role,
        college: newAdmin.collegeName,
        status: newAdmin.status,
      },
    });
  } catch (error) {
    await session.abortTransaction();

    // Handle specific error types
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: Object.values(error.errors).map((err) => err.message),
      });
    }

    console.error("Admin Registration Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  } finally {
    session.endSession();
  }
};

const allCollegeUsers = async (req, res, next) => {
  const { userId } = req.user;
  const { page, pagesize, search } = req.query;
  const query = { createdBy: userId };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }
  const options = {
    page: parseInt(page),
    pagesize: parseInt(pagesize),
    select: "userName email affiliatedUniversity userPermissions role",
  };

  const result = await commonHelper.find(Auth, query, options);

  successHandler(res, result?.data);
};

const updateCollegeUser = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    if (req.user.role !== "college_admin" && req.user.role !== "superadmin") {
      return res.status(403).json({
        success: false,
        message: "Unauthorized: Insufficient permissions to update users",
      });
    }

    const { id: collegeUserId } = req.params;
    const { collegeId, userId } = req.user;

    // Check if the user to update exists
    const userToUpdate = await Auth.findById({ _id: collegeUserId }).session(
      session
    );
    if (!userToUpdate) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (
      userToUpdate.collegeName.toString() !== collegeId.toString() &&
      req.user.role !== "superadmin"
    ) {
      await session.abortTransaction();
      return res.status(403).json({
        success: false,
        message:
          "Unauthorized: You can only update users from your own college",
      });
    }

    // Extract update fields
    const {
      email,
      password,
      mobileNumber,
      userName,
      role,
      selectedPermissions = [],
    } = req.body;

    const updateData = {};

    if (email) {
      // Check if new email already exists for another user
      if (email !== userToUpdate.email) {
        const emailExists = await Auth.findOne({
          email,
          _id: { $ne: userId },
        }).session(session);

        if (emailExists) {
          await session.abortTransaction();
          return res.status(409).json({
            success: false,
            message: "Email already in use by another user",
          });
        }
        updateData.email = email;
      }
    }

    // Update other fields if provided
    if (userName) updateData.userName = userName;
    if (mobileNumber) updateData.mobileNumber = mobileNumber;
    if (role) updateData.role = role;
    if (selectedPermissions.length > 0)
      updateData.userPermissions = selectedPermissions;

    // Update password if provided
    if (password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }

    // Update the user
    const updatedUser = await Auth.findByIdAndUpdate(
      collegeUserId,
      { $set: updateData },
      { new: true, runValidators: true, session }
    ).select("userName email role userPermissions");

    await session.commitTransaction();

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    await session.abortTransaction();

    // Handle specific error types
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: Object.values(error.errors).map((err) => err.message),
      });
    }

    console.error("Update User Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  } finally {
    session.endSession();
  }
};

const deleteCollegeUser = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    if (req.user.role !== "college_admin" && req.user.role !== "superadmin") {
      return res.status(403).json({
        success: false,
        message: "Unauthorized: Insufficient permissions to delete users",
      });
    }

    const { id: userId } = req.params;
    const { collegeId, userId: adminId } = req.user;

    // Prevent self-deletion
    if (userId === adminId) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account",
      });
    }

    // Check if user exists
    const userToDelete = await Auth.findById({ _id: userId }).session(
      session
    );
    if (!userToDelete) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check if the user belongs to the same college as the admin
    if (
      userToDelete.collegeName.toString() !== collegeId.toString() &&
      req.user.role !== "superadmin"
    ) {
      await session.abortTransaction();
      return res.status(403).json({
        success: false,
        message:
          "Unauthorized: You can only delete users from your own college",
      });
    }

    // Check if trying to delete a college_admin (only superadmin can delete college_admin)
    if (
      userToDelete.role === "college_admin" &&
      req.user.role !== "superadmin"
    ) {
      await session.abortTransaction();
      return res.status(403).json({
        success: false,
        message:
          "Unauthorized: Only superadmin can delete college administrators",
      });
    }

    // Delete the user
    await Auth.findByIdAndDelete(userId).session(session);

    await session.commitTransaction();

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    await session.abortTransaction();
    console.error("Delete User Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  } finally {
    session.endSession();
  }
};

const getCollegeUserById = async (req, res, next) => {
  try {
    const { id: userId } = req.params;
    const { collegeId, userId: adminId } = req.user;

    // Check permissions
    if (
      req.user.role !== "college_admin" &&
      req.user.role !== "superadmin" &&
      userId !== adminId
    ) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized: Insufficient permissions",
      });
    }

    const user = await Auth.findById(userId)
      .select("userName email mobileNumber userPermissions role status")
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check if the user belongs to the same college as the admin
    if (
      user.collegeName &&
      user.collegeName.toString() !== collegeId.toString() &&
      req.user.role !== "superadmin" &&
      userId !== adminId
    ) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized: You can only view users from your own college",
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const profileInfo = async (req, res, next) => {
  const { userId } = req.user;

  const user = await authmodel
    .findById({ _id: userId })
    .populate({
      path: "collegeName",
      select: "Name Location logo",
      populate: [
        {
          path: "State",
          select: "name",
        },
        {
          path: "District",
          select: "name",
        },
      ],
    })
    .select("mobileNumber adminName userName email role")
    .lean();

  if (!user || user.length === 0) {
    errorHandler(res, "User not found", 404);
  }
  const response = {
    ...user,
    collegeDetails: user?.collegeName,
    collegeDetails: {
      Name: user?.collegeName?.Name,
      State: user?.collegeName?.State?.name,
      District: user?.collegeName?.District?.name,
      Location: user?.collegeName?.Location,
      logo: user?.collegeName?.logo,
    },
  };

  delete response?.collegeName;
  // delete response?.collegeDetails;

  successHandler(res, response);
};

module.exports = {
  addCollegeUser,
  allCollegeUsers,
  getCollegeUserById,
  deleteCollegeUser,
  updateCollegeUser,
  profileInfo,
};
