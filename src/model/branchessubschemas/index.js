// Re-export all subschemas so they can be imported from one place

const {
  yearlyFeeSchema,
  semesterFeeSchema,
  feeStructureSchema,
  ugDegreeVariantSchema,
  courseVariantSchema,
  entranceExamSchema,
  subjectRequirementSchema,
  lateralEntrySchema,
  workExperienceSchema,
  nriCriteriaSchema,
  stateCounselingSchema,
  eligibilityValidationSchema,
} = require("../subschemas"); 

module.exports = {
  yearlyFeeSchema,
  semesterFeeSchema,
  feeStructureSchema,
  ugDegreeVariantSchema,
  courseVariantSchema,
  entranceExamSchema,
  eligibilityValidationSchema,
  // also export others if you need them elsewhere
  subjectRequirementSchema,
  lateralEntrySchema,
  workExperienceSchema,
  nriCriteriaSchema,
  stateCounselingSchema,
};