const Joi = require("joi");

const createAccreditationBodyValidation = (data) => {
  const schema = Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),

    code: Joi.string().trim().uppercase().min(2).max(20).optional(),

    description: Joi.string().max(300).optional(),

    isActive: Joi.boolean().optional(),
  });

  return schema.validate(data);
};

const updateAccreditationBodyValidation = (data) => {
  const schema = Joi.object({
    name: Joi.string().trim().min(2).max(100).optional(),

    code: Joi.string().trim().uppercase().min(2).max(20).optional(),

    description: Joi.string().max(300).optional(),

    isActive: Joi.boolean().optional(),
  }).min(1);

  return schema.validate(data);
};

module.exports = {
  createAccreditationBodyValidation,
  updateAccreditationBodyValidation,
};
