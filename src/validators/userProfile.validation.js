const Joi = require("joi");
Joi.objectId = require("joi-objectid")(Joi);

const validateUpdateProfile = (data) => {
  const updateProfileSchema = Joi.object({
    name: Joi.string().trim().min(2).max(50).optional(),

    preferredCourses: Joi.array()
      .items(
        Joi.object({
          courseId: Joi.objectId().required(),

          branchIds: Joi.array().items(Joi.objectId()).optional(),
        }),
      )
      .optional(),

    preferredLocations: Joi.object({
      states: Joi.array().items(Joi.objectId()).optional(),

      cities: Joi.array().items(Joi.objectId()).optional(),
    }).optional(),
  });

  return updateProfileSchema.validate(data);
};

module.exports = {
  validateUpdateProfile,
};
