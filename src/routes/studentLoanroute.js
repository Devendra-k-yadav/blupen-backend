const express = require("express");
const { authMiddleware } = require("../middlewares/authMiddleware");
const { checkValidationResult } = require("../utils/utils");
const {
  studentLoanValidation,
} = require("../validators/studentLoanValidation");
const studentLoan = require("../controller/superadmin/loanmanagement");
const multer = require("multer");
const { sizeToBytes } = require("../middlewares/fileSize");
const  fileFilter  = require("../middlewares/fileFilter");
const { handleMulterError } = require("../middlewares/multererror");
const storage = multer.memoryStorage();

const router = express.Router();


const upload = multer({
    storage,
    fileFilter,
    limits: { fieldSize: sizeToBytes(50, "MB"), files: 10 },
  });


  const uploadMiddleware = upload.fields([
    { name: "bondified_certificate", maxCount: 1 },
    { name: "admission_letter", maxCount: 1 },
    { name: "income_cerificate", maxCount: 1 },
    { name: "passportSizePhoto", maxCount: 1 },         
    { name: "permanentAddressProof", maxCount: 1 },  
    { name: "aadharCard", maxCount: 1 },  
    { name: "panCard", maxCount: 1 },  
  ]);
  

router.post(
  "/apply-loan",
  authMiddleware,
  uploadMiddleware,
  handleMulterError,
//   studentLoanValidation,
//   checkValidationResult,
  studentLoan.createStudentLoan
);

module.exports =  router ;
