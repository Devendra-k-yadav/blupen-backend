const {
  errorHandler,
  generateOTP,
  sendOTPEmail,
  successHandler,
} = require("../../utils/utils");
const bcrypt = require("bcryptjs");
const Auth = require("../../model/auth");
const { User } = require("../../model/user");
const commonHelper = require("../../helper/commonHelper");
const { default: mongoose } = require("mongoose");

const subadminregister = async (req, res, next) => {
  try {
    const {
      mobileNumber,
      userName,
      email,
      role,
      password,
      adminDesignation,
      userPermissions = [],
      logo,
    } = req.body;
    const { userId } = req.user;

    const isExistuser = await Auth.findOne({
      $and: [{ email }, { role }],
    });
    if (isExistuser) {
      return errorHandler(res, "This email is already registered.");
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // const otp = generateOTP();
    const newAdmin = new Auth({
      email,
      userName,
      password: hashedPassword,
      mobileNumber,
      role: role,
      otp: "",
      status: "approved",
      userPermissions: userPermissions,
      registeredBy: userId,
      adminDesignation,
      isActive:true,
      logo,
    });

    // Save new admin
    await newAdmin.save();

    return successHandler(res, "User registered successfully");
  } catch (error) {
    next(error);
  }
};

const getAllSubAdmins = async (req, res, next) => {
  const { page = 1, pageSize = 10, collegeId } = req.query;
  const { userId } = req.user;
  const parsedPage = parseInt(page);
  const parsedPageSize = parseInt(pageSize);
  const skip = (parsedPage - 1) * parsedPageSize;

  const query = {
    _id: { $ne: userId },
    role: { $ne: "superadmin" },
    status: "approved",
  };

  if (collegeId) {
    query.collegeName = collegeId;
  }

  const [totalCount, subAdminList] = await Promise.all([
    Auth.countDocuments(query),
    Auth.find(query)
      .select("userName email mobileNumber userPermissions role adminDesignation collegeName")
      .populate({
        path: "collegeName",
        select: "Name logo",
      })
      .skip(skip)
      .limit(parsedPageSize)
      .lean(),
  ]);

  const pagination = {
    currentPage: parsedPage,
    pageSize: parsedPageSize,
    totalItems: totalCount,
    totalPages: Math.ceil(totalCount / parsedPageSize),
  };

  successHandler(res, subAdminList, "Fetch All Subadmins Successfully", 200, "Success", pagination);
};

const updatesubadmin = async (req, res) => {
  console.log(req.user);

  try {
    if (req.user.role !== "superadmin") {
      return res.status(403).json({
        success: false,
        message: "Unauthorized: Insufficient permissions to update users",
      });
    }

    const { adminId } = req.body;
    const { userId } = req.user;

    if (!adminId) {
      return errorHandler(res, "adminId is required");
    }

    // Check if the user to update exists
    const userToUpdate = await Auth.findById({ _id: adminId });
    if (!userToUpdate) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (
      userToUpdate._id.toString() !== userId.toString() &&
      req.user.role === "admin"
    ) {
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
      adminDesignation,
      role,
      userPermissions = [],
    } = req.body;

    const updateData = {};

    if (email) {
      // Check if new email already exists for another user
      if (email !== userToUpdate.email) {
        const emailExists = await Auth.findOne({
          email,
          _id: { $ne: userId },
        });

        if (emailExists) {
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
    if (adminDesignation) updateData.adminDesignation = adminDesignation;
    if (userPermissions.length > 0)
      updateData.userPermissions = userPermissions;

    // Update password if provided
    if (password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }

    console.log(updateData);

    // Update the user
    const updatedUser = await Auth.findByIdAndUpdate(
      adminId,
      { $set: updateData },
      { new: true, runValidators: true },
    ).select("userName email role userPermissions adminDesignation");

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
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
  }
};

const deleteCollegeadmin = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    if (req.user.role !== "superadmin") {
      return res.status(403).json({
        success: false,
        message: "Unauthorized: Insufficient permissions to delete users",
      });
    }

    const { admin } = req.body;
    const { userId: adminId } = req.user;

    // Prevent self-deletion
    if (admin === adminId) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account",
      });
    }

    // Check if user exists
    const userToDelete = await Auth
      .findById({ _id: admin })
      .session(session);
    if (!userToDelete) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check if the user belongs to the same college as the admin
    if (
      userToDelete._id.toString() !== adminId.toString() &&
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
    if (userToDelete.role === "admin" && req.user.role !== "superadmin") {
      await session.abortTransaction();
      return res.status(403).json({
        success: false,
        message:
          "Unauthorized: Only superadmin can delete college administrators",
      });
    }

    // Delete the user
    await Auth.findByIdAndDelete({ _id: admin }).session(session);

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

const getAllUsers = async (req, res, next) => {
  const { searchQuery, page = 1, limit = 10 } = req.body;

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.max(1, Math.min(100, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  // Build search conditions
  let searchCondition = {};
  if (searchQuery) {
    searchCondition = {
      $or: [
        { userName: { $regex: searchQuery, $options: "i" } },
        { email: { $regex: searchQuery, $options: "i" } },
        { mobileNumber: { $regex: searchQuery, $options: "i" } },
      ],
    };
  }

  // Fetch from Auth collection
  const authQuery = {
    role: { $ne: "superadmin" },
    _id: { $ne: new mongoose.Types.ObjectId(String(req.user.userId)) },
    ...searchCondition,
  };

  const [authUsers, studentUsers, authCount, studentsCount] = await Promise.all(
    [
      Auth.find(authQuery).select("_id userName email role").lean(),
      User.find(searchCondition)
        .select("_id userName email mobileNumber")
        .lean(),
      Auth.countDocuments(authQuery),
      User.countDocuments(searchCondition),
    ],
  );

  // Transform auth users (no mobile number)
  const transformedAuthUsers = authUsers.map((user) => ({
    _id: user._id,
    userName: user.userName,
    email: user.email,
    mobileNumber: null,
    role: user.role,
  }));

  // Transform student users (add role as "student")
  const transformedStudentUsers = studentUsers.map((user) => ({
    _id: user._id,
    userName: user.userName,
    email: user.email,
    mobileNumber: user.mobileNumber,
    role: "student",
  }));

  // Merge both arrays
  const allUsers = [...transformedAuthUsers, ...transformedStudentUsers];

  // Apply pagination
  const paginatedUsers = allUsers.slice(skip, skip + limitNum);

  const totalCount = authCount + studentsCount;
  const totalPages = Math.ceil(totalCount / limitNum);

  const response = {
    users: paginatedUsers,
    pagination: {
      currentPage: pageNum,
      totalPages,
      totalCount,
      limit: limitNum,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    },
  };

  successHandler(res, response, "All Users Fetched Successfully");
};

module.exports = {
  subadminregister,
  getAllSubAdmins,
  updatesubadmin,
  deleteCollegeadmin,
  getAllUsers,
};
