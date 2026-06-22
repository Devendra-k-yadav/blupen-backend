const Joi = require("joi");

const validateCreateGallery = (data) => {
  const schema = Joi.object({
    title: Joi.string().trim().required().messages({
      "any.required": "Title is required",
    }),

    description: Joi.string().allow("").optional(),

    category: Joi.string()
      .valid(
        "Campus",
        "Events",
        "Sports",
        "Cultural",
        "Academic",
        "Labs",
        "Classrooms",
        "Library",
        "Hostel",
        "Infrastructure",
        "Placements",
        "Workshops",
        "Seminars",
        "Festivals",
        "Industrial Visits",
        "Convocation",
        "Other",
      )
      .default("Campus"),

    // Captions array support
    captions: Joi.alternatives()
      .try(Joi.array().items(Joi.string().allow("")), Joi.string().allow(""))
      .optional(),
  });

  return schema.validate(data);
};

const validateUpdateGallery = (data) => {
  const schema = Joi.object({
    title: Joi.string().trim().optional().messages({
      "string.base": "Title must be a string",
    }),

    description: Joi.string().allow("").optional(),

    category: Joi.string()
      .valid(
        "Campus",
        "Events",
        "Sports",
        "Cultural",
        "Academic",
        "Labs",
        "Classrooms",
        "Library",
        "Hostel",
        "Infrastructure",
        "Placements",
        "Workshops",
        "Seminars",
        "Festivals",
        "Industrial Visits",
        "Convocation",
        "Other",
      )
      .optional(),

    isActive: Joi.boolean().optional(),
  });

  return schema.validate(data);
};

module.exports = {
  validateCreateGallery,
  validateUpdateGallery,
};
