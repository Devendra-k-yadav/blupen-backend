const Joi = require("joi");

const validateRegisterWithCollege = (data) => {
  const schema = Joi.object({
    password: Joi.string().min(6).max(50).required().messages({
      "string.empty": "Password is required",
      "string.min": "Password must be at least 6 characters",
    }),

    collegeName: Joi.string().trim().min(2).max(200).required().messages({
      "string.empty": "College name is required",
      "string.min": "College name must be at least 2 characters",
      "string.max": "College name must be less than 200 characters",
    }),

    collegeCode: Joi.string()
      .trim()
      .uppercase()
      .min(2)
      .max(20)
      .required()
      .messages({
        "string.empty": "College code is required",
        "string.min": "College code must be at least 2 characters",
        "string.max": "College code must be less than 20 characters",
      }),
  });

  return schema.validate(data);
};

module.exports = { validateRegisterWithCollege };
