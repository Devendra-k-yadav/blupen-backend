const _ = require("lodash");
const { User } = require("../model/user");
const { handleOtpVerification } = require("../services/otpService");
const generateCustomId = require("../utils/idGenerator.util");
const { uploadToS3, deleteFromS3 } = require("../helper/uploadHelpers");

const registerOrLoginUser = async (req, res) => {
  const { email, phone, otp, name } = req.body;
  const filter = email ? { email } : { phone };

  const result = await handleOtpVerification({ filter, otp, purpose: "REGISTER_OR_LOGIN" });
  
  if (!result.success) {
    return res.status(result.status).json({ success: false, message: result.message });
  }
  
  let isNew = false;
  let user = await User.findOne(filter);

  if (!user) {
    const userId = await generateCustomId({ type: "student", prefix: "STU" });

    user = await User.create({ userId, name, email, phone });
    isNew = true;
  }

  const accessToken = user.generateAccessToken();
  const refreshToken = await user.generateRefreshToken();

  const responseUser = _.pick(user.toObject(), [
    "_id",
    "name",
    "email",
    "phone",
    "role",
  ]);

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(201).json({
    success: true,
    message: isNew ? "User registered successfully" : "User logged in successfully",
    data: responseUser,
    accessToken,
  });
};

const getMyProfile = async (req, res) => {
  const { id: userId } = req.user;

  const user = await User.findById(userId).select("-password");

  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  res.json({ success: true, data: user });
};

const updateContactInfo = async (req, res) => {
  const { id: userId } = req.user;
  const { email, phone } = req.otpSession;

  if (!email && !phone) {
    return res.status(400).json({ success: false, message: "No contact info found in session token" });
  }

  const filter = email ? { email } : { phone };

  const existingUser = await User.findOne({ ...filter, _id: { $ne: userId } });
  if (existingUser) {
    return res.status(400).json({ success: false, message: "Email or phone already in use." });
  }

  const updateData = email ? { email } : { phone };

  const updatedUser = await User.findByIdAndUpdate(userId, updateData, { new: true }).lean();

  res.json({
    success: true,
    message: "Contact info updated successfully",
    data: {
      id: updatedUser._id,
      name: updatedUser?.name,
      email: updatedUser?.email,
      phone: updatedUser?.phone,
    },
  });
};

const uploadProfileImage = async (req, res) => {
  const { id: userId } = req.user;

  if (!req.file) {
    return res.json({ success: true, message: "No image provided, nothing updated" });
  }

  const user = await User.findById(userId);

  if (user?.imageUrl) {
    await deleteFromS3(user.imageUrl);
  }

  const imageUrl = await uploadToS3(req.file, `users/${userId}/profile`);

  await User.findByIdAndUpdate(userId, { imageUrl });

  res.json({
    success: true,
    message: "Profile image updated",
    data: { imageUrl },
  });
};

const removeProfileImage = async (req, res) => {
  const { id: userId } = req.user;

  const user = await User.findById(userId);

  if (!user?.imageUrl) {
    return res.json({ success: true, message: "No profile image to delete" });
  }

  await deleteFromS3(user.imageUrl);

  await User.findByIdAndUpdate(userId, { $unset: { imageUrl: "" } });

  res.json({
    success: true,
    message: "Profile image removed",
  });
};

module.exports = {
  getMyProfile,
  registerOrLoginUser,
  updateContactInfo,
  uploadProfileImage,
  removeProfileImage
};
