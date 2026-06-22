const { Gallery } = require("../../model/gallery");
const { College } = require("../../model/college");
const { uploadToS3, deleteFromS3 } = require("../../helper/uploadHelpers");
const { successHandler } = require("../../utils/utils");

const createGallery = async (req, res) => {
  const { title, description, category } = req.body;
  const { id: userId } = req.user;

  const college = await College.findOne({ createdBy: userId });
  if (!college) return res.status(404).json({ success: false, message: "College not found" });

  const collegeId = college._id;

  const mediaFiles = req.files?.media || [];
  const thumbnailFiles = req.files?.thumbnails || [];

  if (!mediaFiles.length) {
    return res.status(400).json({
      message: "Media files required",
    });
  }

  // Captions parsing
  let captions = req.body.captions || [];

  if (typeof captions === "string") {
    captions = [captions];
  }

  const media = [];

  let thumbnailPointer = 0;

  for (let i = 0; i < mediaFiles.length; i++) {
    const file = mediaFiles[i];

    const url = await uploadToS3(file, "gallery");

    const type = file.mimetype.startsWith("video") ? "video" : "image";

    let thumbnailUrl = "";

    // If video → assign next thumbnail
    if (type === "video") {
      if (thumbnailFiles[thumbnailPointer]) {
        thumbnailUrl = await uploadToS3(thumbnailFiles[thumbnailPointer], "gallery");
        thumbnailPointer++; // move to next thumbnail
      }
    }

    media.push({
      url,
      type,
      caption: captions[i] || "",
      thumbnail: thumbnailUrl,
    });
  }

  const gallery = await Gallery.create({
    collegeId,
    title,
    description,
    category,
    media,
    createdBy: userId,
  });

  successHandler(
    res,
    gallery,
    "Gallery created successfully",
    201,
    "Success",
  );
};

const getAllGalleries = async (req, res) => {
  const { id: userId } = req.user;

  const college = await College.findOne({ createdBy: userId });
  if (!college) return res.status(404).json({ success: false, message: "College not found" });

  const collegeId = college._id;

  const { category } = req.query;

  const filter = {
    collegeId,
    isActive: true,
  };

  if (category) {
    filter.category = category;
  }

  const galleries = await Gallery.find(filter).sort({ createdAt: -1 });

  successHandler(
    res,
    galleries,
    "Gallery fetched successfully",
    200,
    "Success",
  );
};

const getSingleGallery = async (req, res) => {
  const { id: userId } = req.user;
  const { id: galleryId } = req.params;
  
  const college = await College.findOne({ createdBy: userId });
  if (!college) return res.status(404).json({ success: false, message: "College not found" });

  const gallery = await Gallery.findOne({ _id: galleryId, collegeId: college._id });

  if (!gallery) {
    return res.status(404).json({ success: false, message: "Gallery not found" });
  }

  successHandler(
    res,
    gallery,
    "Gallery fetched successfully",
    200,
    "Success",
  );
};

const updateGalleryDetails = async (req, res, next) => {
  const { id: galleryId } = req.params;
  const { id: userId } = req.user;
 
  const college = await College.findOne({ createdBy: userId });
  if (!college) return res.status(404).json({ success: false, message: "College not found" });

  const gallery = await Gallery.findOne({ _id: galleryId, collegeId: college._id });

  if (!gallery) {
    return res.status(404).json({ success: false, message: "Gallery not found" });
  }

  const { title, description, category, isActive } = req.body;

  if (title !== undefined) gallery.title = title;
  if (description !== undefined) gallery.description = description;
  if (category !== undefined) gallery.category = category;
  if (isActive !== undefined) gallery.isActive = isActive;

  await gallery.save();

  successHandler(
    res,
    gallery,
    "Gallery details updated successfully",
    200,
    "Success",
  );
};

const addGalleryMedia = async (req, res, next) => {
  const { id: galleryId } = req.params;
  const { id: userId } = req.user;
 
  const college = await College.findOne({ createdBy: userId });
  if (!college) return res.status(404).json({ success: false, message: "College not found" });

  const gallery = await Gallery.findOne({ _id: galleryId, collegeId: college._id });

  if (!gallery) {
    return res.status(404).json({ success: false, message: "Gallery not found" });
  }

  const mediaFiles = req.files?.media || [];
  const thumbnailFiles = req.files?.thumbnails || [];

  if (!mediaFiles.length) {
    return res.status(400).json({ message: "Media files required" });
  }

  let captions = req.body.captions || [];

  if (typeof captions === "string") {
    captions = [captions];
  }

  let thumbnailPointer = 0;
  const newMedia = [];

  for (let i = 0; i < mediaFiles.length; i++) {
    const file = mediaFiles[i];

    const url = await uploadToS3(file, "gallery");

    const type = file.mimetype.startsWith("video") ? "video" : "image";

    let thumbnailUrl = "";

    if (type === "video") {
      if (thumbnailFiles[thumbnailPointer]) {
        thumbnailUrl = await uploadToS3(thumbnailFiles[thumbnailPointer], "gallery");
        thumbnailPointer++;
      }
    }

    newMedia.push({
      url,
      type,
      caption: captions[i] || "",
      thumbnail: thumbnailUrl,
    });
  }

  gallery.media.push(...newMedia);

  await gallery.save();

  successHandler(
    res,
    gallery,
    "Media added successfully",
    200,
    "Success",
  );
};

const deleteGalleryMedia = async (req, res, next) => {
  const { id: userId } = req.user;
  const { galleryId, mediaId } = req.params;

  const college = await College.findOne({ createdBy: userId });
  if (!college) return res.status(404).json({ success: false, message: "College not found" });

  const gallery = await Gallery.findOne({ _id: galleryId, collegeId: college._id });

  if (!gallery) {
    return res.status(404).json({ success: false, message: "Gallery not found" });
  }

  const mediaItem = gallery.media.id(mediaId);

  if (!mediaItem) {
    return res.status(404).json({ message: "Media not found" });
  }

  if (mediaItem.url) {
    await deleteFromS3(mediaItem.url);
  }

  if (mediaItem.thumbnail) {
    await deleteFromS3(mediaItem.thumbnail);
  }

  mediaItem.deleteOne();

  await gallery.save();

  successHandler(
    res,
    gallery,
    "Media deleted successfully",
    200,
    "Success",
  );
};

const deleteGallery = async (req, res, next) => {
  const { id: userId } = req.user;
  const { id: galleryId } = req.params;

  const college = await College.findOne({ createdBy: userId });
  if (!college) return res.status(404).json({ success: false, message: "College not found" });

  const gallery = await Gallery.findOne({ _id: galleryId, collegeId: college._id });

  if (!gallery) {
    return res.status(404).json({ success: false, message: "Gallery not found" });
  }

  if (gallery.media && gallery.media.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Cannot delete gallery. Remove all media first.",
    });
  }

  await Gallery.findByIdAndDelete(galleryId);

  successHandler(
    res,
    {},
    "Gallery deleted successfully",
    200,
    "Success",
  );
};

module.exports = {
  createGallery,
  getAllGalleries,
  updateGalleryDetails,
  deleteGalleryMedia,
  addGalleryMedia,
  getSingleGallery,
  deleteGallery,
};
