const multer = require("multer");

const handleMulterError = (error, req, res, next) => {
    if (error instanceof multer.MulterError) {
      switch (error.code) {
        case 'LIMIT_FILE_SIZE':
          return res.status(400).json({
            success: false,
            message: 'File size too large. Maximum size allowed is 5MB.',
            error: error.code
          });
        case 'LIMIT_FILE_COUNT':
          return res.status(400).json({
            success: false,
            message: 'Too many files uploaded.',
            error: error.code
          });
        case 'LIMIT_UNEXPECTED_FILE':
          console.log(req.files)
          return res.status(400).json({
            success: false,
            message: 'Invalid file type. Only images and PDF files are allowed.',
            error: error.code
          });
        default:
          return res.status(400).json({
            success: false,
            message: 'File upload error.',
            error: error.code
          });
      }
    }
    next(error);
  };
  
  module.exports = {  handleMulterError };