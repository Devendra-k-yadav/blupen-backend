const Joi = require("joi");
Joi.objectId = require("joi-objectid")(Joi);

const createCourseValidation = (data) => {
  const schema = Joi.object({
    courseMasterId: Joi.objectId().required(),

    duration: Joi.number().integer().min(1).max(5).required(),

    months: Joi.number().integer().min(0).max(12).required(),
  });

  return schema.validate(data);
};

const updateCourseValidation = (data) => {
  const schema = Joi.object({
    courseMasterId: Joi.objectId(),

    duration: Joi.number().integer().min(1).max(5),

    months: Joi.number().integer().min(0).max(12),

    isActive: Joi.boolean(),
  }).min(1);

  return schema.validate(data);
};

module.exports = {
  createCourseValidation,
  updateCourseValidation,
};
