const Joi = require("joi");

const createBranchValidation = (data) => {
  const schema = Joi.object({
    courseId: Joi.objectId().required(),

    name: Joi.string().trim().min(2).max(100).required(),

    isActive: Joi.boolean().optional(),
  });

  return schema.validate(data);
};

const updateBranchValidation = (data) => {
  const schema = Joi.object({
    courseId: Joi.objectId().optional(),

    name: Joi.string().trim().min(2).max(100).optional(),

    isActive: Joi.boolean().optional(),
  }).min(1);

  return schema.validate(data);
};

module.exports = { createBranchValidation, updateBranchValidation };
