const _ = require("lodash");
const { User } = require("../../model/user");
const { College } = require("../../model/college");
const { CollegeAccess } = require("../../model/collegeAccess");
const { handleOtpVerification } = require("../../services/otpService");

const loginUser = async (req, res) => {
  const { email, phone, otp } = req.body;
  const filter = email ? { email } : { phone };

  const user = await User.findOne(filter);
  if (!user) {
    return res.status(404).json({ success: false, message: "Invalid email or phone" });
  }

  const access = await CollegeAccess.findOne({ userId: user._id, isActive: true }).lean();

  if (!access) {
    return res.status(403).json({
      success: false,
      message: "Access denied. This portal is only for college users.",
    });
  }

  const result = await handleOtpVerification({ filter, otp, purpose: "ADMIN_LOGIN" });

  if (!result.success) {
    return res.status(result.status || 400).json({ success: false, message: result.message });
  }

  const accessToken = user.generateAccessToken();
  const refreshToken = await user.generateRefreshToken();

  let college = null;
  let collegeRole = null;

  if (access) {
    const collegeDoc = await College.findOne({ _id: access.collegeId, isDeleted: false }).lean();

    if (collegeDoc) {
      college = {
        _id: collegeDoc._id,
        name: collegeDoc.name,
        code: collegeDoc.code,
        isActive: collegeDoc.isActive,
      };
      collegeRole = access.role;
    }
  }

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
      college,
      collegeRole,
    },
    accessToken,
  });
};

module.exports = {
  loginUser,
};
