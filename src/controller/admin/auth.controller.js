const _ = require("lodash");
const { User } = require("../../model/user");
const { handleOtpVerification } = require("../../services/otpService");

const loginUser = async (req, res) => {
  const { email, phone, otp } = req.body;
  const filter = email ? { email } : { phone };

  const user = await User.findOne(filter);
  if (!user) return res.status(404).json({ success: false, message: "Invalid email or phone" });
  
  if (!["admin", "super_admin"].includes(user.role)) {
    return res.status(403).json({
      success: false,
      message: "Access denied. Only administrators are allowed to log in to this portal.",
    });
  }

  const result = await handleOtpVerification({ filter, otp, purpose: "ADMIN_LOGIN" });

  if (!result.success) {
    return res.status(result.status).json({ success: false, message: result.message });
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

  res.status(200).json({
    success: true,
    message: "User logged in successfully.",
    data: {
      user: responseUser,
      college: null,
      collegeRole: null,
    },
    accessToken,
  });
};

module.exports = {
  loginUser,
};
