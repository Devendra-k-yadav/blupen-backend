const express = require("express");

const router = express.Router();
const documentscontroller = require("../controller/uploadDocument");
const { authMiddleware } = require("../middlewares/authMiddleware");
const multer = require("multer");
const path = require("path");
const { multerErrorHandler } = require("../helper/uploadErrors");
const {
  uploadDocumentValidation,
} = require("../validators/uploadDocumentValidation");
const { checkValidationResult } = require("../utils/utils");

// Configure storage (memory or disk)
const storage = multer.memoryStorage();

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },

  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();

    const allowedExts = /\.(jpg|jpeg|png|pdf|mp4|mov|avi|wmv|mkv)$/i;

    if (
      file.mimetype === "application/octet-stream" ||
      file.mimetype === "application/zip"
    ) {
      if (allowedExts.test(ext)) {
        console.log("Mobile upload → trusting extension → ACCEPTED\n");
        return cb(null, true);
      }
    } else {
      const allowedMimes = [
        "image/jpeg",
        "image/pjpeg",
        "image/png",
        "application/pdf",
        "video/mp4",
        "video/quicktime",
        "video/x-msvideo",
        "video/x-ms-wmv",
        "video/x-matroska",
      ];

      if (allowedMimes.includes(file.mimetype) && allowedExts.test(ext)) {
        console.log("Desktop/proper client → ACCEPTED\n");
        return cb(null, true);
      }
    }

    console.log("REJECTED\n");
    cb(
      new Error(
        "File type not allowed! Only JPG, PNG, PDF, MP4, MOV, AVI, WMV, MKV are supported."
      )
    );
  },
}).single("file");

router.post(
  "/studentdocuments",
  authMiddleware,
  upload,
  multerErrorHandler,
  uploadDocumentValidation,
  checkValidationResult,
  documentscontroller.uploadDocument
);

router.post("/uploadDocuments", documentscontroller.collegeDoucments);

module.exports = router;
