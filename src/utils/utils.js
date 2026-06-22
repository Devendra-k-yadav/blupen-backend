const nodemailer = require("nodemailer");
const { validationResult } = require("express-validator");
const { default: mongoose } = require("mongoose");

const generateOTP = () => {
  const otpCode = Math.floor(100000 + Math.random() * 900000);
  return otpCode;
};

const sendOTPEmail = async (email, otp, customMailOption = null) => {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });

  const defaultmailOptions = {
    from: process.env.EMAIL_USERNAME,
    to: email,
    subject: "Your OTP Code",
    text: `Your OTP code is: ${otp}`,
    html: `<p>Your OTP code is: <strong>${otp}</strong></p>`,
  };

  let mailOptions;
  if (customMailOption) {
    mailOptions = customMailOption;
  } else {
    mailOptions = defaultmailOptions;
  }

  console.log(mailOptions);

  try {
    // Send the email
    // const info = await transporter.sendMail(mailOptions);
    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.log(error);
        return error;
      } else {
        `Email sent to ${email}: ${info.response}`;
      }
    });
    return true;
  } catch (err) {
    console.error("Error sending OTP email:", err);
    throw new Error("Failed to send OTP email");
  }
};

const successHandler = (
  res,
  data,
  message = "Data Fetched Successfully",
  statusCode = 200,
  status = "Success",
  pagination = null
) => {
  const response = {
    // success: true,
    message: message,
    data: data,
    status: status,
    statusCode: statusCode,
  };

  if (pagination) {
    response.currentPage = pagination.currentPage;
    response.pageSize = pagination.pageSize;
    response.totalItems = pagination.totalItems;
    response.totalPages = pagination.totalPages;
  }

  return res.status(statusCode).json(response);
};

const errorHandler = (
  res,
  errormessage,
  statusCode = 400,
  errorDetails = null
) => {
  return res.status(statusCode).json({
    success: false,
    message: errormessage,
    error: errorDetails,
    status: statusCode,
  });
};

const globalerrohandler = (err, req, res, next) => {
  console.error(err.stack);

  let statusCode = err.status || 500;
  let message = err.message || "Internal Server Error";

  if (err.name === "MongoError" && err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue)[0];
    message = `Duplicate field value for '${field}'. Please use another value.`;
  }
  // Handle Mongoose validation error
  else if (err.name === "ValidationError") {
    statusCode = 400;
    const errors = Object.values(err.errors).map((e) => e.message);
    message = `Validation error: ${errors.join(", ")}`;
  }
  // Handle invalid ObjectId (CastError)
  else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}.`;
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
  });
};

const checkValidationResult = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Validation errors.",
      errors: errors.array(),
    });
  }
  next();
};

const checkIsMongooseId = (keys = []) => {
  return (req, res, next) => {
    try {
      
      const keysToCheck = Array.isArray(keys) ? keys : [keys];

      
      for (let key of keysToCheck) {
        const value = req.params[key] || req.query[key] || req.body[key];
        
        // Skip if value doesn't exist
        if (value === undefined || value === null) {
          return errorHandler(res, `Missing required key: '${key}'`)
        };
        
        // Handle string value
        if (typeof value === "string") {
          if (!mongoose.isValidObjectId(value)) {
            return errorHandler(res, `Invalid ObjectId for '${key}'`);
          }
          continue;
        }
        
        // Handle array value
        if (Array.isArray(value)) {
          if (value.length === 0) {
            return errorHandler(res, `Empty array for key: '${key}'`);
          }
          const invalidIds = value.filter(id => !mongoose.isValidObjectId(id));
          if (invalidIds.length > 0) {
            return errorHandler(res, `Invalid ObjectId(s) in '${key}' array`);
          }
          continue;
        }
        
        // If value is neither string nor array but exists, it's invalid
        return errorHandler(res, `Invalid type for '${key}', expected string or array of ObjectIds`);
      }
      
      next();
    } catch (error) {
      console.error("Error in ObjectID validation:", error);
      next(error);
    }
  };
};

const pagination = async(req,res,next) =>{
  try{
    const page = parseInt(req.bo)
  }
  catch(error){
    next(error)
  }
}

module.exports = {
  generateOTP,
  sendOTPEmail,
  successHandler,
  errorHandler,
  globalerrohandler,
  checkValidationResult,
  checkIsMongooseId,
};
