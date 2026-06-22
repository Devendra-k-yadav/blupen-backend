const { body } = require("express-validator");

// Validator for the registration function
const validateRegistration = async (req, res, next) => {
  const { role } = req.body;
  let validations = [

    body("email")
      .notEmpty()
      .withMessage("Email is required.")
      .isEmail()
      .withMessage("Invalid email format."),
    body("role")
      .notEmpty()
      .withMessage("Role is required.")
      .isIn([
        "institute",
        "superadmin",
        "college_admin",
        "college_user",
      ])
      .withMessage(
        "Invalid role. Role must be one of: 'institute', 'superadmin', 'college_admin', 'college_user'.",
      ),

    body("password")
      .notEmpty()
      .withMessage("Password is required.")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters long."),

    // body("collegeName").custom((value, { req }) => {
    //   if (req.body.role === "college_admin" && !value) {
    //     throw new Error("College name is required for college_admin role.");
    //   }
    //   return true;
    // }),

    // body("adminName").custom((value, { req }) => {
    //   if (req.body.role === "college_admin" && !value) {
    //     throw new Error("Admin name is required for college_admin role.");
    //   }
    //   return true;
    // }),

    // body("adminDesignation").custom((value, { req }) => {
    //   if (req.body.role === "college_admin" && !value) {
    //     throw new Error("Admin name is required for college_admin role.");
    //   }
    //   return true;
    // }),

    // body("affiliatedUniversity")
    //   .optional()
    //   .isString()
    //   .withMessage("Affiliated university must be a string."),

    //   body("logo").optional().isURL().withMessage("Logo URL must be a valid URL."),
    body("UniversityName")
      .optional(),
    body("CollegeType")
      .notEmpty()
      .withMessage("College type is required.")
      .isIn(["Government", "Private", "Autonomous"])
      .withMessage(
        "Invalid college type. College type must be one of: 'Government', 'Private', 'Autonomous'.",
      ),
    body("YearOfEstablishment")
      .notEmpty()
      .withMessage("Year of establishment is required.")
      .isNumeric()
      .withMessage("Year of establishment must be a number."),
    body("State")
      .notEmpty()
      .withMessage("State is required."),
    body("District")
      .notEmpty()
      .withMessage("District is required."),
    body("Location")
      .notEmpty()
      .withMessage("Location is required.")
      .isString()
      .withMessage("Location must be a string."),
  ];
  if (role === "college_admin") {
    validations.push(
      body("collegeName")
        .notEmpty()
        .withMessage("College name is required for college_admin role."),

      body("mobileNumber")
        .notEmpty()
        .withMessage("Mobile number is required.")
        .isMobilePhone()
        .withMessage("Invalid mobile number format."),

      body("adminName")
        .optional()
        .notEmpty()
        .withMessage("Admin name is required for college_admin role."),

      body("adminDesignation")
        .notEmpty()
        .isIn(["collegeAdmin", "Principal", "Director", "Dean"])
        .withMessage("Admin designation is required for college_admin role."),
      body("affiliatedUniversity")
        .optional()
        .isString()
        .withMessage("Affiliated university must be a string.")
    );
  }
  await Promise.all(validations.map((validation) => validation.run(req)));

  next();
};

module.exports = { validateRegistration };
