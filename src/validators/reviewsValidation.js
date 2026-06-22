const Joi = require("joi");

const validateCollegeReview = (data) => {
  const schema = Joi.object({
    collegeId: Joi.string().required(),
    
    categories: Joi.object({
      teachingQuality: Joi.number().integer().min(1).max(5),

      infrastructure: Joi.number().integer().min(1).max(5),

      placements: Joi.number().integer().min(1).max(5),

      campusLife: Joi.number().integer().min(1).max(5),

      faculty: Joi.number().integer().min(1).max(5),

      valueForMoney: Joi.number().integer().min(1).max(5),

      location: Joi.number().integer().min(1).max(5),
    })
      .min(1)
      .required()
      .messages({
        "object.min": "At least one rating category must be provided",
      }),

    review: Joi.string().trim().allow("").max(1000).optional(),
  });

  return schema.validate(data);
};

module.exports = { validateCollegeReview };
