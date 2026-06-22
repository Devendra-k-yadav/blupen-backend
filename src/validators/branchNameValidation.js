const {body} = require('express-validator')

const validateAddBranch = [
  // Required top-level fields
  body('branchName')
    .trim()
    .notEmpty().withMessage('Branch name is required')
    .isLength({ min: 3, max: 120 }).withMessage('Branch name must be 3–120 characters'),

  body('coursename')
    .notEmpty().withMessage('Course type reference (coursename) is required')
    .isMongoId().withMessage('coursename must be a valid MongoDB ObjectId'),

  body('eligibilityAndValidation')
    .isObject().withMessage('eligibilityAndValidation must be an object'),

  body('eligibilityAndValidation.courseType')
    .trim()
    .notEmpty().withMessage('Course type classification is required inside eligibility'),

  body('applicationDetails.applicationStart')
    .notEmpty().withMessage('Application start date is required')
    .isISO8601().toDate().withMessage('Invalid date format for applicationStart'),

  body('applicationDetails.applicationEnd')
    .notEmpty().withMessage('Application end date is required')
    .isISO8601().toDate().withMessage('Invalid date format for applicationEnd'),

  body('availableSeats')
    .notEmpty().withMessage('Available seats is required')
    .isInt({ min: 0 }).withMessage('Available seats must be a non-negative integer'),

  body('cutoffValue')
    .notEmpty().withMessage('Cutoff value is required')
    .isFloat({ min: 0 }).withMessage('Cutoff value must be a non-negative number'),

  body('cutoffMetric')
    .notEmpty().withMessage('Cutoff metric is required')
    .isIn(['RANK', 'PERCENTILE', 'MARKS', 'PERCENTAGE'])
    .withMessage('Invalid cutoff metric'),

  body('duration')
    .trim()
    .notEmpty().withMessage('Duration is required')
    .isLength({ min: 3, max: 50 }).withMessage('Duration should be 3–50 characters'),

  // Optional but useful checks (you can make them stricter)
  body('totalFee').optional().isFloat({ min: 0 }),
  body('registrationFee').optional().isFloat({ min: 0 }),

  body('courseStatus')
    .optional()
    .isIn([
      'ACTIVE', 'INACTIVE', 'DISCONTINUED',
      'APPROVAL_PENDING', 'TEMPORARILY_CLOSED'
    ]),

  // Nested arrays/objects – basic existence checks (you can go deeper)
  body('feeDetails.general').optional().isArray(),
  body('feeDetails.obc').optional().isArray(),
  body('feeDetails.sc_st').optional().isArray(),
  body('feeDetails.nri').optional().isArray(),

  body('placementDetails.averagePackageLPA').optional().isFloat({ min: 0 }),
  body('placementDetails.highestPackageLPA').optional().isFloat({ min: 0 }),
  body('placementDetails.placementPercent').optional().isFloat({ min: 0, max: 100 }),

  // You can add more specific nested validations if needed, e.g.:
  // body('eligibilityAndValidation.admissionModes.directAdmission.enabled').optional().isBoolean(),
  // But usually Mongoose + your pre-validate hooks handle the deep structure
];

module.exports = {validateAddBranch}