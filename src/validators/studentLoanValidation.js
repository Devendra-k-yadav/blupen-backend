const { body } = require("express-validator");

const studentLoanValidation = [
  // Basic validations
  body("fullName")
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Full name must be between 2 and 100 characters")
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage("Full name should contain only letters and spaces"),

  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email address"),

  body("phone")
    .isMobilePhone("en-IN")
    .withMessage("Please provide a valid Indian mobile number"),

  body("dob")
    .isISO8601()
    .toDate()
    .withMessage("Please provide a valid date of birth")
    .custom((value) => {
      const today = new Date();
      const birthDate = new Date(value);
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();

      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      if (age < 16 || age > 80) {
        throw new Error("Age must be between 16 and 80 years");
      }
      return true;
    }),

  body("gender")
    .optional()
    .isIn(["male", "female", "other"])
    .withMessage("Gender must be male, female, or other"),

  body("semester")
    .trim()
    .notEmpty()
    .withMessage("Semester is required")
    .isLength({ max: 10 })
    .withMessage("Semester information must be less than 10 characters"),

  body("sameAsCurrent")
    .custom((value) => {
      if (typeof value === "boolean") return true;
      if (value === "true" || value === "false") return true;
      throw new Error("sameAsCurrent must be a boolean or string 'true'/'false'");
    }),

  // Addresses come as JSON strings, so validate after parsing (custom)
  body("currentAddress").custom((value) => {
    try {
      const address = JSON.parse(value);
      if (!address.street || address.street.length < 5 || address.street.length > 200) {
        throw new Error("Current address street must be between 5 and 200 characters");
      }
      if (!address.city || !/^[a-zA-Z\s]+$/.test(address.city) || address.city.length < 2 || address.city.length > 50) {
        throw new Error("Current address city must be between 2 and 50 characters and contain only letters and spaces");
      }
      if (!address.state || !/^[a-zA-Z\s]+$/.test(address.state) || address.state.length < 2 || address.state.length > 50) {
        throw new Error("Current address state must be between 2 and 50 characters and contain only letters and spaces");
      }
      if (!address.zipCode || !/^[0-9]{6}$/.test(address.zipCode)) {
        throw new Error("Current address ZIP code must be exactly 6 digits");
      }
      return true;
    } catch {
      throw new Error("Invalid JSON format for currentAddress");
    }
  }),

  body("permanentAddress").custom((value, { req }) => {
    try {
      if (req.body.sameAsCurrent === true || req.body.sameAsCurrent === "true") {
        // If same as current, no need to validate permanent address
        return true;
      }
      const address = JSON.parse(value);
      if (!address.street || address.street.length < 5 || address.street.length > 200) {
        throw new Error("Permanent address street must be between 5 and 200 characters");
      }
      if (!address.city || !/^[a-zA-Z\s]+$/.test(address.city) || address.city.length < 2 || address.city.length > 50) {
        throw new Error("Permanent address city must be between 2 and 50 characters and contain only letters and spaces");
      }
      if (!address.state || !/^[a-zA-Z\s]+$/.test(address.state) || address.state.length < 2 || address.state.length > 50) {
        throw new Error("Permanent address state must be between 2 and 50 characters and contain only letters and spaces");
      }
      if (!address.zipCode || !/^[0-9]{6}$/.test(address.zipCode)) {
        throw new Error("Permanent address ZIP code must be exactly 6 digits");
      }
      return true;
    } catch {
      throw new Error("Invalid JSON format for permanentAddress");
    }
  }),

  // Validate coBorrowerDetails JSON string and fields inside it
  body("coBorrowerDetails").custom((value) => {
    try {
      const coBorrower = JSON.parse(value);

      if (!coBorrower.name || typeof coBorrower.name !== "string" || coBorrower.name.trim().length < 2 || coBorrower.name.trim().length > 100) {
        throw new Error("Co-borrower name must be between 2 and 100 characters");
      }
      if (!/^[a-zA-Z\s]+$/.test(coBorrower.name.trim())) {
        throw new Error("Co-borrower name should contain only letters and spaces");
      }

      if (!coBorrower.mobile || !/^[6-9]\d{9}$/.test(coBorrower.mobile)) {
        throw new Error("Please provide a valid 10-digit Indian co-borrower mobile number");
      }

      if (!coBorrower.relation || coBorrower.relation.trim().length < 2 || coBorrower.relation.trim().length > 50) {
        throw new Error("Relation must be between 2 and 50 characters");
      }

      if (!coBorrower.employmentStatus || !["employed", "self-employed", "unemployed", "retired", "student"].includes(coBorrower.employmentStatus)) {
        throw new Error("Invalid employment status");
      }

      return true;
    } catch (err) {
      throw new Error(err.message || "Invalid coBorrowerDetails JSON format");
    }
  }),
];

module.exports = { studentLoanValidation };
