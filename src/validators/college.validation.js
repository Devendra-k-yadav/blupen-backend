const Joi = require("joi");

const updateCollegeValidation = (data) => {
  const schema = Joi.object({
    // 🔹 BASIC
    name: Joi.string().trim().min(2).max(200).optional(),

    code: Joi.string().trim().uppercase().min(2).max(20).optional(),

    abbreviation: Joi.string().trim().min(2).max(20).optional(),

    establishedYear: Joi.number()
      .min(1800)
      .max(new Date().getFullYear())
      .optional(),

    managementType: Joi.string().trim().min(2).max(100).optional(),

    affiliatedUniversity: Joi.string().trim().min(2).max(200).optional(),

    genderIntake: Joi.string().min(2).max(20).optional(),

    registrationType: Joi.string()
      .valid("aishe_code", "registration_number")
      .optional(),

    aisheCode: Joi.when("registrationType", {
      is: "aishe_code",
      then: Joi.string().trim().min(3).max(50).required(),
      otherwise: Joi.forbidden(),
    }),

    registrationNumber: Joi.when("registrationType", {
      is: "registration_number",
      then: Joi.string().trim().min(3).max(100).required(),
      otherwise: Joi.forbidden(),
    }),

    isAutonomous: Joi.boolean().optional(),

    // 🔹 MEDIA (ONLY ALLOWED FIELDS)
    gallery: Joi.array().items(Joi.string().uri().max(2048)).optional(),

    virtualTourUrl: Joi.string().uri().max(2048).optional(),

    // 🔹 ABOUT
    about: Joi.object({
      shortDescription: Joi.string().min(10).max(300).optional(),
      fullDescription: Joi.string().min(20).max(3000).optional(),
      vision: Joi.string().min(10).max(500).optional(),
      mission: Joi.string().min(10).max(500).optional(),
    }).optional(),

    // 🔹 ADDRESS
    address: Joi.object({
      line1: Joi.string().min(5).max(200).optional(),
      city: Joi.string().min(2).max(100).optional(),
      state: Joi.string().min(2).max(100).optional(),
      district: Joi.string().min(2).max(100).optional(),
      pincode: Joi.string().min(4).max(10).optional(),
      areaType: Joi.string().min(2).max(50).optional(),
      landmark: Joi.string().min(2).max(200).optional(),
    }).optional(),

    // 🔹 COORDINATES
    coordinates: Joi.object({
      latitude: Joi.number().min(-90).max(90).optional(),
      longitude: Joi.number().min(-180).max(180).optional(),
      googleMapLink: Joi.string().uri().max(2048).optional(),
    }).optional(),

    // 🔹 CONTACT
    contact: Joi.object({
      admissions: Joi.object({
        phone: Joi.string().min(8).max(15).optional(),
        email: Joi.string().email().max(254).optional(),
        timings: Joi.string().min(3).max(100).optional(),
      }).optional(),

      enquiry: Joi.object({
        phone: Joi.string().min(8).max(15).optional(),
        email: Joi.string().email().max(254).optional(),
      }).optional(),

      whatsapp: Joi.object({
        number: Joi.string().min(8).max(15).optional(),
        timings: Joi.string().min(3).max(100).optional(),
      }).optional(),

      website: Joi.string().uri().max(2048).optional(),
      applicationPortal: Joi.string().uri().max(2048).optional(),
    }).optional(),

    // 🔹 SOCIAL
    socialMedia: Joi.object({
      facebook: Joi.string().uri().max(2048).optional(),
      instagram: Joi.string().uri().max(2048).optional(),
      youtube: Joi.string().uri().max(2048).optional(),
      twitter: Joi.string().uri().max(2048).optional(),
    }).optional(),

    // 🔹 MANAGEMENT
    management: Joi.object({
      chairman: Joi.object({
        name: Joi.string().min(2).max(100).optional(),
      }).optional(),

      principal: Joi.object({
        name: Joi.string().min(2).max(100).optional(),
      }).optional(),
    }).optional(),

    // 🔹 HIGHLIGHTS & AWARDS
    highlights: Joi.array().items(Joi.string().min(2).max(200)).optional(),

    awards: Joi.array()
      .items(
        Joi.object({
          title: Joi.string().min(2).max(200).optional(),
          description: Joi.string().max(500).optional(),
          year: Joi.number().min(1900).max(new Date().getFullYear()).optional(),
          level: Joi.string().min(2).max(50).optional(),
        }),
      )
      .optional(),

    // 🔹 SYSTEM
    isActive: Joi.boolean().optional(),
  }).min(1); // at least one field required

  return schema.validate(data);
};

const validateCollegeStatus = (data) => {
  const schema = Joi.object({
    status: Joi.string().valid("approved", "rejected").required().messages({
      "any.only": "Status must be either 'approved' or 'rejected'",
      "string.empty": "Status is required",
    }),

    rejectionReason: Joi.string()
      .trim()
      .max(500)
      .when("status", {
        is: "rejected",
        then: Joi.required(),
        otherwise: Joi.optional().allow(null, ""),
      })
      .messages({
        "any.required": "Rejection reason is required when status is rejected",
        "string.max": "Rejection reason must be less than 500 characters",
      }),
  });

  return schema.validate(data);
};

module.exports = { updateCollegeValidation, validateCollegeStatus };
