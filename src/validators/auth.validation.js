const Joi = require("joi");

const validateUserLogin = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().trim().optional(),

    phone: Joi.string()
      .pattern(/^[6-9]\d{9}$/) // Indian mobile format
      .optional(),

    otp: Joi.string().length(6).pattern(/^\d+$/).required().messages({
      "string.length": "OTP must be 6 digits",
      "string.pattern.base": "OTP must contain only numbers",
      "any.required": "OTP is required",
    }),
  })
    .or("email", "phone")
    .messages({
      "object.missing": "Either email or phone is required",
    });

  return schema.validate(data);
};

const validateforgotPassword = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().optional(),
    phone: Joi.string()
      .pattern(/^[6-9]\d{9}$/)
      .optional(),
  })
    .or("email", "phone")
    .messages({
      "object.missing": "Email or phone is required",
    });

  return schema.validate(data);
};

const validateResetPassword = (data) => {
  const schema = Joi.object({
    newPassword: Joi.string().min(6).max(50).required().messages({
      "string.empty": "New password is required",
    }),
  });

  return schema.validate(data);
};

const validateRequestRecoveryOtp = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
  });

  return schema.validate(data);
};

const validateVerifytRecoveryOtp = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    otp: Joi.string().length(6).pattern(/^\d+$/).required().messages({
      "string.length": "OTP must be 6 digits",
      "string.pattern.base": "OTP must contain only numbers",
      "any.required": "OTP is required",
    }),
  });

  return schema.validate(data);
};

const validateNewPhoneOtp = (data) => {
  const schema = Joi.object({
    phone: Joi.string().pattern(/^[6-9]\d{9}$/).required(),
  });

  return schema.validate(data);
};

const validateNewPhoneAndUpdate = (data) => {
  const schema = Joi.object({
    phone: Joi.string().pattern(/^[6-9]\d{9}$/).required(),

    otp: Joi.string().length(6).pattern(/^\d+$/).required(),
  });

  return schema.validate(data);
};


module.exports = {
  validateUserLogin,
  validateforgotPassword,
  validateResetPassword,
  validateRequestRecoveryOtp,
  validateVerifytRecoveryOtp,
  validateNewPhoneOtp,
  validateNewPhoneAndUpdate,
};
