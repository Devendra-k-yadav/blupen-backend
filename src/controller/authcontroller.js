const { default: axios } = require("axios");
const jwt = require("jsonwebtoken");
const commonHelper = require("../helper/commonHelper");
const { User:  OtpMobile } = require("../model/user");
const studentprofile = require("../model/profileinfo");
const Auth = require("../model/auth");
const universities = require("../model/University");
const generateCustomId = require("../utils/idGenerator.util");
const {
  generateOTP,
  sendOTPEmail,
  successHandler,
  errorHandler,
} = require("../utils/utils");
const bcrypt = require("bcryptjs");
const notificationdetails = require("../model/notifications");
const { uploadToS3 } = require("../helper/uploadHelpers");
const { State } = require("../model/state");
const { City } = require("../model/city");


async function sendOTP(MobileNo, OTP) {
  const SMS_API_KEY = process.env.SMS_API_KEY;
  const SENDER_ID = process.env.SENDER_ID;

  const text = `Use this OTP ${OTP} for registration. -BUDCEO`;
  const url = `http://axonsms.com/api/mt/SendSMS?APIKey=${SMS_API_KEY}&senderid=${SENDER_ID}&channel=2&DCS=0&flashsms=0&number=91${MobileNo}&&text=${encodeURIComponent(
    text
  )}`;

  try {
    const response = await axios.post(url, null, {
      headers: {
        "Content-Length": "0",
      },
    });

    return response.data;
  } catch (error) {
    console.error("Error sending OTP:", error.message);
    return { status: 0, message: "Failed to integrate" };
  }
}

const generatecode = () => {
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const Number = "0123456789";
  let result = "";

  for (let x = 0; x < 4; x++) {
    result = result + upper[Math.floor(Math.random() * upper.length)];
    if (x < 2) {
      result = result + Number[Math.floor(Math.random() * Number.length)];
    }
  }

  return result;
};

async function mboleLogin(requestBody, res, next) {
  const { mobileNumber, otpType, userName, role, referralCode } = requestBody?.body;

  try {
    if (
      !mobileNumber ||
      mobileNumber?.toString()?.length < 10 ||
      mobileNumber?.toString()?.length > 10
    ) {
      console.warn(`Invalid mobile number format: ${mobileNumber}`);
      return res.status(400).json({
        status: 400,
        message:
          "required mobile Number and mobile Number must be 10 charachters",
      });
    }

    // const otpCode = Math.floor(100000 + Math.random() * 900000);
    const otpCode = process.env.NODE_ENV === "production" ? Math.floor(100000 + Math.random() * 900000) : "123456";
    const expireIn = new Date().getTime() + 60000 * 5;

    const isUserAvailable = await OtpMobile.findOne({
      mobileNumber: mobileNumber,
    });

    // if( isUserAvailable && isUserAvailable.userName !== userName){
    //   return errorHandler(res, "Mobile number already registered with different username",400);
    // }

    let result;


      const studentId = await generateCustomId({
        type: "student",
        prefix: "STU",
      });

    if (isUserAvailable) {
      const referralCode = isUserAvailable?.referralCode
        ? isUserAvailable?.referralCode
        : generatecode();

      console.info(`Updating existing user OTP for mobile: ${mobileNumber}`);

      result = await OtpMobile.findOneAndUpdate(
        { mobileNumber },
        { otpCode, otpType, expireIn, verified: false, referralCode },
        { new: true }
      );
    } else {
      let referredBy = null;
      if (referralCode) {
        const referrer = await OtpMobile.findOne({ referralCode });

        if (referrer) {
          referredBy = referrer._id;
        }
      }
      const otpData = new OtpMobile({
        studentId,
        mobileNumber,
        otpCode,
        otpType,
        expireIn,
        referredBy,
      });
      result = await otpData.save();

      console.info(`Creating profile for new user with mobile: ${mobileNumber}`);

      const userprofile = await studentprofile.create({
        mobileNumber,
        userId: result?.id,
      });
    }

    if (result?._id) {
      // const smsResponse = await sendOTP(mobileNumber, otpCode);
      const smsResponse = process.env.NODE_ENV === "production" && await sendOTP(mobileNumber, otpCode);

      successHandler(res, result, "OTP sent and saved successfully");
    } else {
      return res
        .status(400)
        .json({ status: 400, message: "Failed to save OTP data" });
    }
  } catch (error) {
    next(error);
  }
}

const verifyOTP = async (req, res) => {
  try {
    const { mobileNumber, otp, otpType, fcmToken } = req.body;

    const result = await OtpMobile.findOne({
      mobileNumber: mobileNumber,
      otpCode: otp,
    });

    if (!result) {
      console.warn(`Invalid OTP attempt for mobile: ${mobileNumber}`);
      return res.status(400).json({
        status: 400,
        message: "Please Enter Valid Otp",
      });
    }

    if (result.verified) {
      console.warn(`OTP already verified for mobile: ${mobileNumber}`);
      return res.status(400).json({
        status: 400,
        message:
          "Otp has been already Verified. Please Try again After Some time",
      });
    }

    
    const response = await OtpMobile.findByIdAndUpdate(
      result._id,
      { $set: { verified: true, fcmToken: fcmToken } },
      { new: true }
    );

    
    const isUserAvailable = await studentprofile.find({
      mobileNumber: mobileNumber,
    });

    if (isUserAvailable?.length === 0) {
      await studentprofile.create({
        mobileNumber: mobileNumber,
      });
    }

    
    const payloadForJWT = {
      mobileNumber,
      userId: result._id,
      userName: result.userName,
    };

    const jwtToken = jwt.sign(payloadForJWT, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // Set cookies
    // res.cookie("jwt", jwtToken, {
    //   expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    // });
    res.cookie("jwt", jwtToken, {
      httpOnly: true,
      secure: true, // <== REQUIRED for Chrome when sameSite="none"
      sameSite: "none", // <== REQUIRED for cross-origin Flutter Web
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    // res.cookie("mobileNumber", mobileNumber, {
    //   expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    // });
    // res.cookie("userId", result._id.toString(), {
    //   expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    // });

    console.info(`OTP verification successful for mobile: ${mobileNumber}`);

    return res.status(200).json({
      status: 200,
      message: "OTP Verified, JWT token issued",
      // token: jwtToken,
      data: response,
      isNewUser: isUserAvailable?.length === 0,
    });
  } catch (error) {
    console.error("mainController.js verifyOTP error => ", error);
    return res.status(500).json({
      status: 500,
      message: "OTP Not Verified",
      error: error.message,
    });
  }
};

const generateReferralLink = async (referralCode) => {
  const dynamicLinkDomain = "yourcustom.page.link";
  const link = `https://yourapp.com/referral/${referralCode}`;

  const dynamicLinkData = {
    dynamicLinkInfo: {
      domainUriPrefix: `https://${dynamicLinkDomain}`,
      link: link,
      androidInfo: {
        androidPackageName: "com.yourcompany.yourapp",
      },
      iosInfo: {
        iosBundleId: "com.yourcompany.yourapp",
      },
      socialMetaTagInfo: {
        socialTitle: "Join and earn rewards with my referral code!",
        socialDescription:
          "Use my referral code to get a special bonus when you sign up.",
        socialImageLink: "https://yourwebsite.com/images/referral-banner.jpg",
      },
    },
  };

  try {
    const response = await admin.dynamicLinks().createLink(dynamicLinkData);
    return response.shortLink;
  } catch (error) {
    console.error("Error generating referral link:", error);
    throw new Error("Error generating referral link");
  }
};

const refer = async (req, res, next) => {
  try {
    const { userId } = req.user;

    const query = {
      _id: userId,
    };

    const userDetails = await commonHelper.find(OtpMobile, query, {});

    if (userDetails?.data && userDetails?.data?.length > 0) {
      const user = userDetails?.data[0];
      const referralCode = user.referralCode;

      const hostname = req.headers.host;

      user.referralLink = `https://${hostname}/referral/${referralCode}`;
      successHandler(res, user);
    } else {
      errorHandler(res, "No Details Found");
    }
  } catch (error) {
    next(error);
  }
};

const checkUserBlocked = async (user) => {
  if (user.blockedUntil && user.blockedUntil >= new Date()) {
    throw new Error(
      "You are blocked due to multiple failed attempts. Please try again later."
    );
  }
};

const handleFailedLogin = async (user) => {
  user.failedattempts += 1;
  if (user.failedattempts >= 3) {
    user.blockedUntil = new Date(Date.now() + 30 * 60 * 1000);
  }
  await user.save();
};

const register = async (req, res) => {
  const dummyKey = req.headers["authtoken"];

  if (process.env.authtoken !== dummyKey) {
    return errorHandler(res, "Invalid dummy key. Access denied.", 401);
  }

  const {
    mobileNumber,
    userName,
    email,
    role,
    password,
    adminName,
    adminDesignation,
    collegeName,
    affiliatedUniversity,
    collegeRegistrationNumber,
    CollegeType,
    YearOfEstablishment,
    State,
    District,
    Location,
    userPermissions
  } = req.body;

  if (!email || !role || !password) {
    return res.status(400).json({
      message: "Please provide all required fields.",
    });
  }

  // Check duplicate email
  const existingEmail = await Auth.findOne({ email });
  if (existingEmail) {
    return errorHandler(res, "This email is already registered.", 400);
  }

  // Check duplicate mobile
  if (mobileNumber) {
    const existingMobile = await Auth.findOne({ mobileNumber });
    if (existingMobile) {
      return errorHandler(
        res,
        "This mobile number is already registered.",
        400,
      );
    }
  }
  const stateData = await State.findById(State);
  if (!stateData) {
    return errorHandler(res, "State not found with provided ID", 404);
  }
  const districtData = await City.findById(District);
  if (!districtData) {
    return errorHandler(res, "District not found with provided ID", 404);
  }

  // Validate role
  const validRoles = [
    "institute",
    "superadmin",
    "college_admin",
    "college_user",
  ];

  if (!validRoles.includes(role)) {
    return res.status(400).json({
      message: "Invalid role provided.",
    });
  }

  // Only one superadmin allowed
  if (role === "superadmin") {
    const existingSuperAdmin = await Auth.findOne({ role: "superadmin" });
    if (existingSuperAdmin) {
      return errorHandler(res, "A superadmin is already registered.", 400);
    }
  }

  // Handle file uploads
  let logo;
  let brochure;
  let accreditationCertificate;
  let collegeRegistrationCertificate;

  if (req.files?.logo) {
    const result = await uploadToS3(req.files.logo[0]);
    if (!result) return errorHandler(res, "Error uploading logo", 500);
    logo = result;
  }

   if (req.files?.brochure) {
    const result = await uploadToS3(req.files.brochure[0]);
    if (!result) return errorHandler(res, "Error uploading brochure", 500);
    brochure = result;
  }

  if (req.files?.accreditationCertificate) {
    const result = await uploadToS3(req.files.accreditationCertificate[0]);
    if (!result)
      return errorHandler(
        res,
        "Error uploading accreditation certificate",
        500,
      );
    accreditationCertificate = result;
  }

  if (req?.files?.collegeRegistrationCertificate) {
    const result = await uploadToS3(
      req.files.collegeRegistrationCertificate[0],
    );
    if (!result)
      return errorHandler(
        res,
        "Error uploading college registration certificate",
        500,
      );
    collegeRegistrationCertificate = result;
  }

  // Check if college exists
  let collegeData = await universities.findOne({ Name: collegeName });
  let principalName = adminName;

  if (adminDesignation?.toLowerCase() === "principal") {
    principalName = `${adminName}`;
  }

  const adminUser = await Auth.findOne({ collegeName: collegeData?._id, role: "college_admin" });
  if (adminUser) return errorHandler(
    res,
    "A college with this name is already registered under a college admin. Please choose a different name or contact support.",
    400,
  );

  if (!collegeData) {
    const universityId = await generateCustomId({
      type: "university",
      prefix: "UNI",
      collegeName,
    });

    collegeData = await universities.create({
      universityId,
      Name: collegeName,
      State,
      District,
      Location,
      logo,
      brochure,
      CollegeType,
      collegeRegistrationNumber,
      YearOfEstablishment,
      affiliatedUniversity: affiliatedUniversity ?? "Other",
      collegeRegistrationCertificate,
      rating: 0,
      fees: 0,
      principalName,
    });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const status = role === "superadmin" ? "approved" : "pending";

  const newUser = await Auth.create({
    mobileNumber,
    email,
    userName,
    role,
    password: hashedPassword,
    adminName,
    adminDesignation,
    status,
    collegeName: collegeData?._id,
    userPermissions,
  });

  // Generate OTP
  const otp = process.env.NODE_ENV === "production" ? generateOTP() : "123456";

  await Auth.updateOne({ _id: newUser._id }, { otp });

  // Send OTP via email
  if (process.env.NODE_ENV === "production") {
    const sendEmailStatus = await sendOTPEmail(email, otp);
    if (!sendEmailStatus) {
      return res.status(500).json({
        message: "Failed to send OTP to your email. Please try again.",
      });
    }
  }

  // Create notification
  await notificationdetails.create({
    userId: newUser._id,
    collegeId: collegeData?._id,
  });

  return successHandler(
    res,
    {
      name: newUser.userName,
      email: newUser.email,
      mobileNumber: newUser.mobileNumber,
    },
    "Successfully registered.",
    201,
  );
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await Auth.findOne({ email });
    if (!user) {
      return res.status(400).json({
        message: "User not found.",
      });
    }

    if (!user.isActive) {
      console.warn(`Your account has been suspended. Please contact the administrator for assistance.`);
      return errorHandler(
        res,
        "Your account has been suspended. Please contact the administrator for assistance."
      );
    }

    await checkUserBlocked(user);

    if (
      (user.role === "college" ||
        user.role === "institute" ||
        user.role === "college_admin") &&
      user.status !== "approved"
    ) {
      console.warn(`Your account is not approved by admin yet. Please wait for approval.`);
      return res.status(400).json({
        message:
          "Your account is not approved by admin yet. Please wait for approval.",
      });
    }

    const isMatched = await bcrypt.compare(password, user.password);
    if (!isMatched) {
      await handleFailedLogin(user);
      console.warn(`Incorrect password.`);
      return res.status(400).json({
        message: "Incorrect password.",
      });
    }

    let otp = process.env.NODE_ENV === "production" ? generateOTP() : "123456";
    user.otp = otp;
    user.isVerified = false;

    await user.save();
    if(process.env.NODE_ENV === "production"){
    const sendEmailStatus = sendOTPEmail(user.email, otp);
    if (!sendEmailStatus) {
        
      return res.status(500).json({
        message: "Failed to send OTP to your email. Please try again.",
      });
    }
    }

    // const payloadForJWT = {
    //   userId: user._id,
    //   role: user.role,
    //   collegeId: user.collegeName,
    // };

    // const jwtToken = jwt.sign(payloadForJWT, process.env.JWT_SECRET, {
    //   expiresIn: "7d",
    // });

    // res.cookie("authSession", jwtToken, {
    //   httpOnly: true,
    //   secure: process.env.NODE_ENV === "production",
    //   sameSite: "Strict",
    //   maxAge: 7 * 60 * 60 * 1000,
    // });

    // return res.status(200).json({
    //   message: "OTP sent. Please verify.",
    // });
    console.info(`User login successful: OTP sent to ${user.userName}`);
    successHandler(res, {}, "OTP sent. Please verify.");
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong.",
      error: error.message,
    });
  }
};

const verifyemailotp = async (req, res) => {
  try {
    const { email, otp, otpType } = req.body;
    if (!email || !otp) {
      return res.status(400).json({
        message: "Please provide both email and OTP.",
      });
    }

    const user = await Auth.findOne({ email, otp });
    if (!user) {
      return res.status(400).json({
        message: "Invalid or OTP.",
      });
    }

    await checkUserBlocked(user);

    if (user.isVerified) {
      return res.status(400).json({
        message: "User already verified.",
      });
    }

    if (user.otp !== otp) {
      await handleFailedLogin(user);
      return res.status(400).json({
        message: "Incorrect OTP.",
      });
    }

    user.isVerified = true;
    user.failedattempts = 0;
    user.blockedUntil = null;

    if (otpType === "register") {
      await user.save();
      successHandler(res, {}, "User Registered successfully.");
    } else {
      const payloadForJWT = {
        userId: user._id,
        role: user.role,
        userName: user.userName,
        // collegeId: user.collegeName,
      };
      if (user.role !== "superadmin") {
        payloadForJWT.collegeId = user.collegeName;
      }

      const jwtToken = jwt.sign(payloadForJWT, process.env.JWT_SECRET, {
        expiresIn: "7d",
      });

      if (user.role === "superadmin" || user.role === "admin") {
        res.cookie("superadminauthSession", jwtToken, {
          httpOnly: true,
          secure: true,
          sameSite: "None",
          path: "/",
          maxAge: 7 * 24 * 60 * 60 * 1000,
        });
      } else {
        res.cookie("authSession", jwtToken, {
          httpOnly: true,
          secure: true,
          sameSite: "None",
          path: "/",
          maxAge: 7 * 24 * 60 * 60 * 1000,
        });
      }

      await user.save();

      console.info(`User ${user.userName} verified successfully.`);

      successHandler(res, {}, "User verified successfully.");
    }
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong.",
      error: error.message,
    });
  }
};

const approveUser = async (req, res, next) => {
  const { collegeId } = req.body;
  const { userId } = req.user;

  const [user, admin] = await Promise.all([
    Auth.findOne({ collegeName: collegeId }),
    Auth.findOne({ _id: userId, role: "superadmin" }),
  ]);

  if (!admin) {
    return errorHandler(res, "Only superadmin can approve users.", 403);
  }

  if (!user) {
    return errorHandler(res, "User not found.", 404);
  }

  if (user.status === "approved") {
    return errorHandler(res, "User is already approved.", 400);
  }

  user.status = "approved";
  user.isActive = true;
  await user.save();

  successHandler(res, null, "User approved successfully.", 200);
};

const forgotPassword = async (req, res, next) => {
  const { email, sendVia = "email" } = req.body;

  try {
    const user = await Auth.findOne({ email });

    if (!user) {
      return errorHandler(res, "User not found", 404);
    }

    // Generate OTP based on environment
    let otp;
    if (process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test") {
      otp = "123456"; // Static OTP for development/test
    } else {
      otp = Math.floor(100000 + Math.random() * 900000).toString(); // Random OTP for production
    }

    // Store OTP in database with expiry (15 minutes)
    user.resetPasswordOTP = otp;
    user.resetPasswordOTPExpiry = Date.now() + 15 * 60 * 1000; // 15 minutes
    await user.save();

    // Send OTP only in production
    if (process.env.NODE_ENV === "production") {
      if (sendVia === "email") {
        const mailOptions = {
          from: process.env.EMAIL_USERNAME,
          to: email,
          subject: "Password Reset OTP",
          html: `
            <html>
              <body>
                <h2>Password Reset Request</h2>
                <p>Your OTP for password reset is:</p>
                <h1 style="color: blue; font-size: 32px; letter-spacing: 5px;">${otp}</h1>
                <p>This OTP will expire in 15 minutes.</p>
                <p>If you didn't request this, please ignore this email.</p>
              </body>
            </html>
          `,
        };

        await sendOTPEmail(email, "", mailOptions);
      } else if (sendVia === "sms" && user.mobileNumber) {
        // Send OTP via SMS (implement your SMS service here)
        // await sendSMS(user.mobileNumber, `Your password reset OTP is: ${otp}`);
      } else {
        return errorHandler(res, "Invalid send method or mobile number not found", 400);
      }
    }

    // Response message based on environment
    const message =
      process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test"
        ? `OTP generated successfully. (Dev/Test Mode - OTP: ${otp})`
        : sendVia === "email"
        ? "OTP has been sent to your email."
        : "OTP has been sent to your mobile number.";

    successHandler(res, {}, message);
  } catch (error) {
    next(error);
  }
};

const verifyOTPAndResetPassword = async (req, res, next) => {
  const { email, otp, newPassword } = req.body;

  try {
    // Validate input
    if (!email || !otp || !newPassword) {
      return errorHandler(res, "Email, OTP, and new password are required", 400);
    }

    // Find user
    const user = await Auth.findOne({ email });

    if (!user) {
      return errorHandler(res, "User not found", 404);
    }

    // Check if OTP exists
    if (!user.resetPasswordOTP) {
      return errorHandler(res, "No OTP found. Please request a new one.", 400);
    }

    // Check if OTP is expired
    if (Date.now() > user.resetPasswordOTPExpiry) {
      user.resetPasswordOTP = undefined;
      user.resetPasswordOTPExpiry = undefined;
      await user.save();
      return errorHandler(res, "OTP has expired. Please request a new one.", 400);
    }

    // Verify OTP
    if (user.resetPasswordOTP !== otp) {
      return errorHandler(res, "Invalid OTP", 400);
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and clear OTP fields
    user.password = hashedPassword;
    user.resetPasswordOTP = undefined;
    user.resetPasswordOTPExpiry = undefined;
    await user.save();

    console.info(`Password reset successful for user: ${user}`);

    successHandler(res, {}, "Password updated successfully");
  } catch (error) {
    next(error);
  }
};

const resendOTP = async (req, res, next) => {
  const { email, sendVia = "email" } = req.body;

  try {
    const user = await Auth.findOne({ email });

    if (!user) {
      return errorHandler(res, "User not found", 404);
    }

    // Generate OTP based on environment
    let otp;
    if (process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test") {
      otp = "123456"; // Static OTP for development/test
    } else {
      otp = Math.floor(100000 + Math.random() * 900000).toString(); // Random OTP for production
    }

    // Update OTP in database
    user.resetPasswordOTP = otp;
    user.resetPasswordOTPExpiry = Date.now() + 15 * 60 * 1000;
    await user.save();

    // Send OTP only in production
    if (process.env.NODE_ENV === "production") {
      if (sendVia === "email") {
        const mailOptions = {
          from: process.env.EMAIL_USERNAME,
          to: email,
          subject: "Password Reset OTP - Resend",
          html: `
            <html>
              <body>
                <h2>Password Reset Request</h2>
                <p>Your new OTP for password reset is:</p>
                <h1 style="color: blue; font-size: 32px; letter-spacing: 5px;">${otp}</h1>
                <p>This OTP will expire in 15 minutes.</p>
              </body>
            </html>
          `,
        };

        await sendOTPEmail(email, "", mailOptions);
      } else if (sendVia === "sms" && user.mobileNumber) {
        // await sendSMS(user.mobileNumber, `Your password reset OTP is: ${otp}`);
      }
    }

    // Response message based on environment
    const message =
      process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test"
        ? `New OTP generated successfully. (Dev/Test Mode - OTP: ${otp})`
        : sendVia === "email"
        ? "New OTP has been sent to your email."
        : "New OTP has been sent to your mobile number.";

    successHandler(res, {}, message);
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    const { role } = req.user;

    if (role === "superadmin" || role === "admin") {
      res.clearCookie("superadminauthSession", {
        httpOnly: true,
        secure: true,
        sameSite: "None",
        path: "/",
      });
    } else {
      res.clearCookie("authSession", {
        httpOnly: true,
        secure: true,
        sameSite: "None",
        path: "/",
      });
    }

    successHandler(res, {}, "Logged out successfully");
  } catch (error) {
    next(error);
  }
};

const getprofile = async (req, res, next) => {
  const { userId } = req.user;

  const user = await Auth
    .findById({ _id: userId })
    .populate("collegeName", "Name")
    .select("mobileNumber adminName userName userPermissions email role")
    .lean();

  if (!user || user.length === 0) {
    return errorHandler(res, "User not found", 404);
  }
  let responsedata = {};

  if (user?.role === "college_admin" || user?.role === "superadmin") {
    responsedata = { ...user, userName: user?.userName };
    delete responsedata.adminName;
  } else {
    console.log("trigger");
    responsedata = { ...user, userName: user?.userName };
    delete responsedata.adminName;
  }

  successHandler(res, responsedata);
};


module.exports = {
  mboleLogin,
  verifyOTP,
  register,
  verifyemailotp,
  login,
  approveUser,
  refer,
  forgotPassword,
  getprofile,
  verifyOTPAndResetPassword,
  logout,
  resendOTP,
};
