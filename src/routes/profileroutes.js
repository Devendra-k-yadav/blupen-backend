const express = require("express");
const multer = require("multer");

const studentAdmissionController = require("../controller/profilecontroller");
const otpcontroller = require("../controller/authcontroller");
const { validateRegistration } = require("../validators/collegeresitrationValidator");
const { checkValidationResult } = require("../utils/utils");
const { userSignupValidation } = require("../validators/userSignupValidation");
const personalInfoValidation = require("../validators/personalInfoValidation");
const validateAcademicInfo = require("../validators/academicInfoValidation");
const { validateRequiredDocuments } = require("../validators/userDocumentsValidation");
const {
  authMiddleware,
  loginMiddleware,
  customerMiddleware,
} = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/authorize");
const fileFilter = require("../middlewares/fileFilter");

const router = express.Router();
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 40 * 1024 * 1024, // 100MB (for videos)
  },
});

router.post(
  "/update-profileinfo",
  authMiddleware,
  personalInfoValidation,
  checkValidationResult,
  studentAdmissionController.updateProfile,
);

router.post(
  "/upload-user-documents",
  authMiddleware,
  upload.fields([
    { name: "tenthdoucment", maxCount: 1 },
    { name: "twelthdocument", maxCount: 1 },
    { name: "transfercertificate", maxCount: 1 },
    { name: "aadharcard", maxCount: 1 },
    { name: "passport", maxCount: 1 },
    { name: "castedocument", maxCount: 1 },
    { name: "migration", maxCount: 1 },
    { name: "domicile", maxCount: 1 },
    { name: "graduation", maxCount: 1 },
  ]),
  validateRequiredDocuments([
    "tenthdoucment",
    "aadharcard",
    "transfercertificate",
  ]),
  studentAdmissionController.updateDocuments,
);

router.delete(
  "/delete-user-document",
  authMiddleware,
  studentAdmissionController.deleteDocument,
);

router.post(
  "/update-fcm",
  authMiddleware,
  studentAdmissionController.updatefcm,
);

router.get(
  "/get-profileinfo",
  authMiddleware,
  studentAdmissionController.profileDetails,
);

router.post(
  "/sign-in",
  userSignupValidation,
  checkValidationResult,
  otpcontroller.mboleLogin,
);

router.post("/verify-otp", otpcontroller.verifyOTP);

router.post(
  "/academicinfo",
  authMiddleware,
  validateAcademicInfo,
  checkValidationResult,
  studentAdmissionController.academicInfo,
);

router.post("/refer", authMiddleware, otpcontroller.refer);

// router.post(
//   "/admin/register",
//   upload.fields([
//     { name: "accreditationCertificate", maxCount: 1 },
//     { name: "logo", maxCount: 1 },
//     { name: "collegeRegistrationCertificate", maxCount: 1 },
//   ]),
//   validateRegistration,
//   checkValidationResult,
//   multerErrorHandler,
//   otpcontroller.register,
// );


router.post("/admin/Verify", otpcontroller.verifyemailotp);
router.post("/admin/login", loginMiddleware, otpcontroller.login);

router.post(
  "/admin/register",
  upload.fields([
    { name: "accreditationCertificate", maxCount: 1 },
    { name: "logo", maxCount: 1 },
    { name: "collegeRegistrationCertificate", maxCount: 1 },
    { name: "brochure", maxCount: 1 },
  ]),
  validateRegistration,
  checkValidationResult,
  otpcontroller.register,
);

router.post(
  "/superadmin/approve-college",
  [customerMiddleware, authorize("superadmin")],
  otpcontroller.approveUser,
);

router.get("/admin/getprofile", customerMiddleware, otpcontroller.getprofile);
router.post("/admin/forgot-password", otpcontroller.forgotPassword);
router.post("/admin/reset-password", otpcontroller.verifyOTPAndResetPassword);
router.post("/admin/resend-otp", otpcontroller.resendOTP);
router.post("/admin/logout", customerMiddleware, otpcontroller.logout);

module.exports = router;
