const bcrypt = require("bcrypt");
const { User } = require("../model/user");
const { sendOTP } = require("../services/smsService");
const { sendMail } = require("../services/mailService");
const { handleOtpRequest, handleOtpVerification } = require("../services/otpService");

const requestOTP = async (req, res) => {
  const { email, phone, password, flowType } = req.body;
  const filter = email ? { email } : { phone };

  const user = await User.findOne(filter);

  // ===== Flow Handling =====
  if (flowType === "login") {
    if (!user) {
      return res.status(400).json({ success: false, message: "User does not exist. Please register first." });
    }
  }

  if (flowType === "register") {
    if (user) {
      return res.status(400).json({ success: false, message: "User already exists. Please login." });
    }
  }

  if (flowType === "add_email") {
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }

    if (user) {
      return res.status(400).json({ success: false, message: "Email already in use" });
    }
  }

  // ===== Password Validation (Optional) =====
  if (password) {
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  }

  // ===== OTP Handling =====
  const result = await handleOtpRequest({ filter });

  if (!result.success) {
    return res.status(result.status).json({ success: false, message: result.message });
  }

  const isProd = process.env.NODE_ENV === "production";

  if (isProd && phone) {
    await sendOTP(phone, result.otp);
  }

  res.json({
    success: true,
    flow: flowType,
    message: `OTP sent successfully for ${flowType} process.`,
  });
};

const verifyOTP = async (req, res) => {
  const { email, phone, otp } = req.body;
  const filter = email ? { email } : { phone };

  const result = await handleOtpVerification({ filter, otp, purpose: "OTP_VERIFY" });

  if (!result.success) {
    return res.status(result.status).json({ success: false, message: result.message });
  }

  res.json({ success: true, message: result.message, sessionToken: result.sessionToken });
};

module.exports = {
  requestOTP,
  verifyOTP,
};