const cloudinary = require("cloudinary").v2;
const path = require("path");
const fs = require("fs");
const uploadDocs = require("../model/uploadDocuments");
const multer = require("multer");
const { uploadToS3 } = require("../helper/uploadHelpers");
const { errorHandler, successHandler } = require("../utils/utils");
const acadamicmodel = require("../model/academicinformation");

const uploadDocument = async (req, res) => {
  try {
    const { userId } = req.user;
    const { type } = req.body;
    if (!req.file) {
      return res.status(400).json({
        message: "file must be required",
        status: 400,
      });
    }
    const isExistacademics = await acadamicmodel.findOne({ userId: userId });
    if (!isExistacademics) {
      return errorHandler(
        res,
        "Academic information not found. Please fill academic details first.",
        400
      );
    }
    
    if(isExistacademics[type]){
      return errorHandler(res, `Document of type ${type} already uploaded. delete First`, 400);
    }

    const result = await uploadToS3(req.file, "student_documents");
    
    if(!result){
      return errorHandler(res, "Error uploading document to S3", 500);
    }

    isExistacademics[type] = result;
    await isExistacademics.save();
   

    return successHandler(
      res,
      result,
      "Document uploaded successfully.",
      201
    );
  } catch (error) {
    return errorHandler(res, error.message, 500);
  }
};
// const collegeDoucments = async (req, res) => {
//   const storage = multer.diskStorage({
//     destination: (req, file, cb) => {
//       const uploadDir = path.join(__dirname, "uploads");
//       if (!fs.existsSync(uploadDir)) {
//         fs.mkdirSync(uploadDir);
//       }
//       cb(null, uploadDir);
//     },
//     filename: (req, file, cb) => {
//       cb(null, Date.now() + "-" + file.originalname);
//     },
//   });

//   const upload = multer({
//     storage: storage,
//     // limits: { fieldSize: 2 * 1024 * 1024 },
//     fileFilter: (req, file, cb) => {
//       const allowedFileTypes = /jpeg|jpg|png|pdf|mp4|mov|avi|wmv|mkv/;
//       const extname = allowedFileTypes.test(file.mimetype);
//       const mimetype = allowedFileTypes.test(file.originalname.toLowerCase());

//       if (mimetype) {
//         return cb(null, true);
//       } else {
//         return cb(
//           new Error(
//             "Invalid file type. Only JPG, PNG, and PDF files are allowed."
//           )
//         );
//       }
//     },
//   }).single("file");

//   upload(req, res, async (err) => {
//     console.log(req.file)
//     if (err) {
//       if (err.code === "LIMIT_FILE_SIZE") {
//         return res.status(400).json({
//           message: "File size is greater than 2MB.",
//           error: err.message,
//           status: 400,
//         });
//       }
//       return res.status(400).json({
//         message: "There is no Upload Document",
//         error: err.message,
//         status: 400,
//       });
//     }
//     if (!req.file) {
//       return res.status(400).json({
//         message: "file must be required",
//         status: 400,
//         error: err.message,
//       });
//     }
//     const result = await cloudinary.uploader.upload(req.file.path, {
//       folder: "student_documents",
//     });

//     try {
//       // const { userId } = req.user;
//       const { type } = req.body;
//       const newDocument = new uploadDocs({
//         type,
//         fileurl: result.secure_url,
//       });

//       await newDocument.save();

//       return res.status(201).json({
//         status: 201,
//         message: "Document uploaded successfully.",
//         document: newDocument,
//       });
//     } catch (error) {
//       return res.status(500).json({
//         status: 500,
//         message: "Error uploading document to Cloudinary",
//         error: error.message,
//       });
//     }
//   });
// };

const collegeDoucments = async (req, res) => {
  const storage = multer.memoryStorage({
    destination: (req, file, cb) => {
      const uploadDir = path.join(__dirname, "uploads");
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir);
      }
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      cb(null, Date.now() + "-" + file.originalname);
    },
  });

  const upload = multer({
    storage: storage,
    limits: { fileSize: 100 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      const allowedFileTypes = /jpeg|jpg|png|pdf|mp4|mov|avi|wmv|mkv/;
      const extname = path
        .extname(file.originalname)
        .toLowerCase()
        .substring(1);
      const isValid = allowedFileTypes.test(extname);

      if (isValid) {
        return cb(null, true);
      } else {
        return cb(
          new Error(
            "Invalid file type. Only JPG, PNG, PDF, MP4, MOV, AVI, WMV, and MKV files are allowed."
          )
        );
      }
    },
  }).single("file");

  upload(req, res, async (err) => {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          message: "File size is too large.",
          error: err.message,
          status: 400,
        });
      }
      return res.status(400).json({
        message: "There is no Upload Document",
        error: err.message,
        status: 400,
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "file must be required",
        status: 400,
        error: "No file uploaded",
      });
    }

    try {
      console.log(req.file);
      const fileExt = path.extname(req.file.originalname).toLowerCase();
      const isVideo = /\.mp4|\.mov|\.avi|\.wmv|\.mkv/.test(fileExt);

      // Set the appropriate resource_type based on file type
      const uploadOptions = {
        folder: isVideo ? "student_videos" : "student_documents",
        resource_type: isVideo ? "video" : "auto",
      };

      // const result = await cloudinary.uploader.upload(
      //   req.file.path,
      //   uploadOptions
      // );
      const result = await uploadToS3(req.file);
      
      const { type } = req.body;
      const newDocument = new uploadDocs({
        type,
        fileurl: result,
        resource_type: isVideo ? "video" : "image",
      });

      await newDocument.save();

      return res.status(201).json({
        status: 201,
        message: isVideo
          ? "Video uploaded successfully."
          : "Document uploaded successfully.",
        document: newDocument,
      });
    } catch (error) {
      console.error("Cloudinary upload error:", error);
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      return res.status(500).json({
        status: 500,
        message: "Error uploading file to Cloudinary",
        error: error.message,
      });
    }
  });
};

module.exports = { uploadDocument, collegeDoucments };
