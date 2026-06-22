const _ = require("lodash");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { User } = require("../model/user");
const { Token } = require("../model/token");
const { sendOTP } = require("../services/smsService");
const { sendMail } = require("../services/mailService");
const { handleOtpRequest, handleOtpVerification } = require("../services/otpService");

const requestRecoveryOtp = async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(404).json({ success: false, message: "User not found with this email" });
  }

  const result = await handleOtpRequest({ filter: { email } });
  if (!result.success) return res.status(result.status).json({ success: false, message: result.message });
  
  const isProd = process.env.NODE_ENV === "production";

  if (isProd) await sendMail(email, result.otp);
  
  res.json({
    success: true,
    message: "Recovery OTP sent to email",
  });
};

const verifyRecoveryOtp = async (req, res) => {
  const { email, otp } = req.body;

  const result = await handleOtpVerification({ filter: { email }, otp, purpose: "CHANGE_PHONE" });

  if (!result.success) return res.status(result.status).json({ success: false, message: result.message });
  
  res.json({
    success: true,
    message: "Email verified",
    sessionToken: result.sessionToken,
  });
};

const requestNewPhoneOtp = async (req, res) => {
  const { phone } = req.body;

  const existingUser = await User.findOne({ phone });
  if (existingUser) {
    return res.status(400).json({ success: false, message: "Phone already in use" });
  }

  const result = await handleOtpRequest({ filter: { phone } });
  if (!result.success) return res.status(result.status).json({ success: false, message: result.message });

  const isProd = process.env.NODE_ENV === "production";

  if (isProd) await sendOTP(phone, result.otp);
  
  res.json({
    success: true,
    message: "OTP sent to new phone",
  });
};

const verifyNewPhoneAndUpdate = async (req, res) => {
  const { phone, otp } = req.body;
  const { email } = req.otpSession;

  const existingUser = await User.findOne({ phone });
  if (existingUser) {
    return res.status(400).json({ success: false, message: "Phone already in use" });
  }

  const result = await handleOtpVerification({ filter: { phone }, otp, purpose: "CHANGE_PHONE" });
  if (!result.success) return res.status(result.status).json({ success: false, message: result.message });
  
  const user = await User.findOne({ email });
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  user.phone = phone;
  await user.save();

  res.json({
    success: true,
    message: "Phone number updated successfully.",
  });
};

const forgotPassword = async (req, res) => {
  const { email, phone } = req.body;

  const filter = email ? { email } : { phone };

  const user = await User.findOne(filter);
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  const result = await handleOtpRequest({ filter });
  
  if (!result.success) {
    return res.status(result.status).json({ success: false, message: result.message });
  }
  
  const isProd = process.env.NODE_ENV === "production";
  if (isProd && phone) await sendOTP(phone, result.otp);
    
  res.status(200).json({
    success: true,
    message: "OTP sent successfully for password reset",
  });
};

const resetPassword = async (req, res) => {
  const { newPassword } = req.body;
  const { email, phone } = req.otpSession;

  if (!email && !phone) {
    return res.status(400).json({ success: false, message: "No contact info found in session token" });
  }

  const filter = email ? { email } : { phone };

  const user = await User.findOne(filter);
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  user.password = hashedPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: "Password reset successfully",
  });
};

const refreshToken = async (req, res) => {
  const refreshToken = req.cookies?.refreshToken || req.headers["cookies"];

  if (!refreshToken) {
    return res.status(401).json({ success: false, message: "Refresh token is missing." });
  }

  const storedToken = await Token.findOne({ token: refreshToken });

  if (!storedToken) {
    res.clearCookie("refreshToken");
    return res.status(401).json({ success: false, message: "Refresh token is invalid or expired." });
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
  } catch (err) {
    res.clearCookie("refreshToken");
    return res.status(401).json({ success: false, message: "Invalid refresh token." });
  }

  const user = await User.findById(decoded.id).select("name email phone role permissionVersion");
  if (!user) {
    res.clearCookie("refreshToken");
    return res.status(404).json({ success: false, message: "User not found." });
  }
  
  const accessToken = user.generateAccessToken();

  res.json({
    success: true,
    message: "Access token refreshed successfully.",
    data: user,
    accessToken,
  });
};

const logout = async (req, res) => {
  const refreshToken = req.cookies?.refreshToken || req.headers["cookies"];

  if (!refreshToken) {
    return res.status(401).json({ success: false, message: "Refresh token is missing." });
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
  } catch (err) {
    res.clearCookie("refreshToken");
    return res.status(401).json({ success: false, message: "Invalid or expired token." });
  }

  const result = await Token.deleteOne({ userId: decoded.id });

  res.clearCookie("refreshToken");

  if (result.deletedCount === 0) {
    return res.status(404).json({ success: false, message: "Session not found or already logged out." });
  }

  res.json({ success: true, message: "Logout successful." });
};


module.exports = {
  requestRecoveryOtp,
  verifyRecoveryOtp,
  requestNewPhoneOtp,
  verifyNewPhoneAndUpdate,
  forgotPassword,
  resetPassword,
  refreshToken,
  logout,
};
