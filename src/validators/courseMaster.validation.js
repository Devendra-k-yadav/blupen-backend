const Joi = require("joi");
Joi.objectId = require("joi-objectid")(Joi);

const createCourseValidation = (data) => {
  const schema = Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),

    isActive: Joi.boolean().optional(),
  });

  return schema.validate(data);
};

const updateCourseValidation = (data) => {
  const schema = Joi.object({
    name: Joi.string().trim().min(2).max(100).optional(),
    
    isActive: Joi.boolean().optional(),
  }).min(1);

  return schema.validate(data);
};

module.exports = { createCourseValidation, updateCourseValidation };
