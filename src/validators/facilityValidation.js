const Joi = require("joi");

const validateCreateFacility = (data) => {
  const schema = Joi.object({
    name: Joi.string()
      .valid(
        "Library",
        "Laboratory",
        "Hostel",
        "Sports Complex",
        "Cafeteria",
        "Auditorium",
        "Transport",
        "WiFi",
        "Medical Facility",
        "Gym",
        "Parking",
        "Other",
      )
      .required()
      .messages({
        "any.required": "Facility name is required",
        "any.only": "Invalid facility type",
      }),

    description: Joi.string().allow("").optional(),

    displayOrder: Joi.number().integer().min(0).optional(),

    isActive: Joi.boolean().optional(),
  });

  return schema.validate(data);
};

const validateUpdateFacility = (data) => {
  const schema = Joi.object({
    name: Joi.string()
      .valid(
        "Library",
        "Laboratory",
        "Hostel",
        "Cafeteria",
        "Auditorium",
        "Transport",
        "WiFi",
        "Medical Facility",
        "Other",
      )
      .optional(),

    description: Joi.string().allow("").optional(),

    displayOrder: Joi.number().integer().min(0).optional(),

    isActive: Joi.boolean().optional(),
  });

  return schema.validate();
};

module.exports = {
  validateCreateFacility,
  validateUpdateFacility,
};
