const Joi = require("joi");

const addAccreditationValidation = (data) => {
  const schema = Joi.object({
    accreditationBody: Joi.string().trim().min(2).max(100).required(),

    accreditationStatus: Joi.string()
      .valid(
        "Accredited",
        "Approved",
        "Recognized",
        "Provisionally Accredited",
        "Not Accredited",
        "Pending",
        "Expired",
        "Revoked",
        "Under Review",
      )
      .required(),

    accreditationDate: Joi.date().optional(),

    certificateNumber: Joi.string().min(2).max(100).optional(),

    validFrom: Joi.date().optional(),
    validTill: Joi.date().greater(Joi.ref("validFrom")).optional(),

    accreditationScore: Joi.number().min(0).max(100).optional(),

    accreditationGrade: Joi.string().max(10).optional(),

    accreditationReport: Joi.string().uri().optional(),

    remarks: Joi.string().max(500).optional(),
  });

  return schema.validate(data);
};

module.exports = { addAccreditationValidation };
