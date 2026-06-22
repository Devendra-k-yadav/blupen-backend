const { body } = require("express-validator");

const updateUniversityValidator = [

  body("id")
    .notEmpty().withMessage("University id is required")
    .isMongoId().withMessage("Invalid University id"),

  body("Name")
    .optional()
    .isString().withMessage("Name must be a string")
    .trim(),

  body("Website")
    .optional()
    .isURL().withMessage("Invalid website URL"),

  body("YearOfEstablishment")
    .optional()
    .isInt({ min: 1800, max: new Date().getFullYear() })
    .withMessage("Invalid Year of Establishment"),

  body("rating")
    .optional(),

  body("minFee")
    .optional(),

  body("maxFee")
    .optional(),

  body("registrationfee")
    .optional(),

  body("principalEmail")
    .optional()
    .isEmail().withMessage("Invalid principal email"),

  body("directorEmail")
    .optional()
    .isEmail().withMessage("Invalid director email"),

  
  body("socialMediaLinks.facebook")
    .optional(),

  body("socialMediaLinks.instagram")
    .optional(),

  body("socialMediaLinks.twitter")
    .optional(),

  body("socialMediaLinks.linkedin")
    .optional(),

  body("socialMediaLinks.youtube")
    .optional(),

  // ================= MULTIPLE ACCREDITATIONS =================

  body("accreditations.*.accreditationBody")
    .optional(),

  body("accreditations.*.accreditationStatus")
    .optional()
    .isIn(["Accredited", "Not Accredited", "Pending", "Expired", "Revoked"])
    .withMessage("Invalid accreditation status"),

  body("accreditations.*.accreditationGrade")
    .optional(),

  body("accreditations.*.accreditationScore")
    .optional(),

  body("accreditations.*.validFrom")
    .optional(),

  body("accreditations.*.validTill")
    .optional(),

];


module.exports = {
  updateUniversityValidator,
};