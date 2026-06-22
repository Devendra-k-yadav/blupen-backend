const express = require("express");
const multer = require("multer");

const galleryController = require("../../controller/collegeAdmin/gallery.controller");
const authenticateUser = require("../../middlewares/auth");
const authorizeRole = require("../../middlewares/authorizeRole");
const fileFilter = require("../../middlewares/fileFilter");
const validateMongoId = require("../../middlewares/validateMongoId");
const validator = require("../../middlewares/validator");
const {
  validateCreateGallery,
  validateUpdateGallery,
} = require("../../validators/galleryValidation");

const router = express.Router();
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 40 * 1024 * 1024, // 100MB (for videos)
  },
});


router
  .route("/")
  .get([authenticateUser], galleryController.getAllGalleries)
  .post([authenticateUser, authorizeRole("college_super_admin", "college_admin"), upload.fields([{ name: "media", maxCount: 50 }, { name: "thumbnails", maxCount: 50 }]), validator(validateCreateGallery)], galleryController.createGallery)

router
  .route("/:id")
  .get([authenticateUser, validateMongoId()], galleryController.getSingleGallery)
  .patch([authenticateUser, authorizeRole("college_super_admin", "college_admin"), validateMongoId(), validator(validateUpdateGallery)], galleryController.updateGalleryDetails)
  .delete([authenticateUser, authorizeRole("college_super_admin", "college_admin"), validateMongoId()], galleryController.deleteGallery);

router
  .route("/:id/media")
  .patch([authenticateUser, authorizeRole("college_super_admin", "college_admin"), validateMongoId(), upload.fields([ { name: "media", maxCount: 50 }, { name: "thumbnails", maxCount: 50 }])], galleryController.addGalleryMedia) 

router
  .route("/:galleryId/media/:mediaId")
  .delete([authenticateUser, authorizeRole("college_super_admin", "college_admin"), validateMongoId("galleryId"), validateMongoId("mediaId")], galleryController.deleteGalleryMedia)
  

module.exports = router;
