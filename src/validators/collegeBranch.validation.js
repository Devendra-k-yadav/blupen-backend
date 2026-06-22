const Joi = require("joi");
Joi.objectId = require("joi-objectid")(Joi);

const collegeBranchSchema = Joi.object({
  collegeId: Joi.objectId().required(),

  collegeCourseId: Joi.objectId().required(),

  branchMasterId: Joi.objectId().required(),

  totalSeats: Joi.number().integer().min(1).max(1000).required(),

  availableSeats: Joi.number().integer().min(0).optional(),

  admission: Joi.object({
    startDate: Joi.date().required(),

    endDate: Joi.date().greater(Joi.ref("startDate")).required(),

    isOpen: Joi.boolean().optional(),
  }).required(),

  isActive: Joi.boolean().optional(),
});

const createBranchValidation = (data) => {


  return collegeBranchSchema.validate(data);
};

const updateBranchValidation = (data) => {
  const updateCollegeBranchSchema = collegeBranchSchema.fork(
  ["collegeId", "collegeCourseId", "branchMasterId", "totalSeats", "admission"],
  (field) => field.optional()
);

  return updateCollegeBranchSchema.validate(data);
};

module.exports = {
  createBranchValidation,
  updateBranchValidation,
};
