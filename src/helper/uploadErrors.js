const multer = require("multer");
const path = require("path");

const multerErrorHandler = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    console.log("Multer Error:", err);
  
    let message = "File upload error";
    if (err.code === "LIMIT_FILE_SIZE") {
      message = "File too large. Maximum size allowed is 2MB.";
    } else if (err.code === "LIMIT_FILE_COUNT") {
      message = "Too many files uploaded.";
    } else if (err.code === "LIMIT_UNEXPECTED_FILE") {
      message = "Unexpected field name. Expected 'file'.";
    } else {
      message = err.message || "Multer upload error";
    }
    return res.status(400).json({
      success: false,
      message,
      status: 400,
    });
  }

  
  if (err?.message?.includes?.("Invalid file type")) {
    return res.status(400).json({
      success: false,
      message: err.message,
      status: 400,
    });
  }

  
  if (!req.file && !err) {
    return res.status(400).json({
      success: false,
      message: "No file uploaded. 'file' field is required.",
      status: 400,
    });
  }

  
  next(err);
};

const fileFilter = (req, file, cb) => {
  const originalName = file.originalname || "";
  const ext = path.extname(originalName).toLowerCase(); 
  const mimetype = file.mimetype;

  
  const allowedExtensions = [
    ".jpg", ".jpeg", ".png", ".pdf",
    ".mp4", ".mov", ".avi", ".wmv", ".mkv",
    ".heic", ".heif" 
  ];

  const allowedMimes = [
    "image/jpeg",
    "image/pjpeg",
    "image/png",
    "image/heic",
    "image/heif",
    "application/pdf",
    "video/mp4",
    "video/quicktime",
    "video/x-msvideo",
    "video/x-ms-wmv",
    "video/x-matroska",
    "application/octet-stream",
  ];

  
  if (allowedMimes.includes(mimetype)) {
  
    if (!ext || allowedExtensions.includes(ext)) {
      console.log(`✅ ACCEPTED: ${originalName} | MIME: ${mimetype} | Ext: ${ext || 'none'}`);
      return cb(null, true);
    }
  }

  
  if (mimetype === "application/octet-stream" || mimetype === "application/zip") {
    if (!ext) {
      // No extension? Try to trust common mobile patterns or reject safely
      console.log(`⚠️  No extension + octet-stream → REJECTED: ${originalName}`);
      return cb(new Error("File must have a valid extension"), false);
    }

    if (allowedExtensions.includes(ext)) {
      console.log(`📱 MOBILE UPLOAD ACCEPTED (trusting extension): ${originalName}`);
      return cb(null, true);
    }
  }

  // Everything else → reject
  console.log(`❌ REJECTED: ${originalName} | MIME: ${mimetype} | Ext: ${ext}`);
  cb(new Error("Invalid file type. Allowed: JPG, PNG, PDF, MP4, MOV, AVI, WMV, MKV"), false);
};

module.exports = {
  multerErrorHandler,
  fileFilter,
};