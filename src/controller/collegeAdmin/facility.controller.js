const { Facility } = require("../../model/facility");
const { College } = require("../../model/college");
const { uploadToS3, deleteFromS3 } = require("../../helper/uploadHelpers");
const { successHandler } = require("../../utils/utils");


const createFacility = async (req, res) => {
  const { id: userId } = req.user;
  const { name, description, displayOrder, isActive } = req.body;

  const college = await College.findOne({ createdBy: userId });
  if (!college) return res.status(404).json({ success: false, message: "College not found" });
  
  const collegeId = college._id;

  const facilityExist = await Facility.findOne({ name, collegeId });
  if (facilityExist) return res.json({ success: false, message: "facility already exist with this name" });

  let iconUrl = "";
  if (req.files?.icon?.[0]) {
    iconUrl = await uploadToS3(req.files.icon[0], "facility/");
  }

  const imageFiles = req.files?.images || [];
  const images = [];

  for (const file of imageFiles) {
    const url = await uploadToS3(file, "facility/");
    images.push({ url });
  }

  const facility = await Facility.create({
    collegeId,
    name,
    description,
    icon: iconUrl,
    images,
    displayOrder,
    isActive,
    createdBy: userId,
  });

  successHandler(res, facility, "Facility created", 201, "Success");
};

const getAllFacilities = async (req, res) => {
  const { id: userId } = req.user;
 
  const college = await College.findOne({ createdBy: userId });
  if (!college) return res.status(404).json({ success: false, message: "College not found" });
  
  const facilities = await Facility.find({
    collegeId: college._id,
    isActive: true,
  }).sort({ displayOrder: 1 });

  successHandler(res, facilities, "Facilities fetched", 200, "Success");
};

const getSingleFacility = async (req, res) => {
  const { id: userId } = req.user;
  const { id: facilityId } = req.params;
  
  const college = await College.findOne({ createdBy: userId });
  if (!college) return res.status(404).json({ success: false, message: "College not found" });

  const collegeId = college._id;

  const facility = await Facility.findOne({ _id: facilityId, collegeId });

  if (!facility) {
    return res.status(404).json({ message: "Facility not found" });
  }

  successHandler(res, facility, "Facility fetched", 200, "Success");
};

const updateFacilityDetails = async (req, res) => {
  const { id: userId } = req.user;
  const { id: facilityId } = req.params;

  const college = await College.findOne({ createdBy: userId });
  if (!college) return res.status(404).json({ success: false, message: "College not found" });

  const facility = await Facility.findOne({ _id: facilityId, collegeId: college._id  });
  if (!facility) {
    return res.status(404).json({ message: "Facility not found" });
  }

  const { name, description, displayOrder, isActive } = req.body;

  if (name !== undefined) facility.name = name;
  if (description !== undefined) facility.description = description;
  if (displayOrder !== undefined) facility.displayOrder = displayOrder;
  if (isActive !== undefined) facility.isActive = isActive;

  await facility.save();

  successHandler(res, facility, "Facility updated", 200, "Success");
};

const addFacilityImages = async (req, res) => {
  const { id: userId } = req.user;
  const { id: facilityId } = req.params;

  const college = await College.findOne({ createdBy: userId });
  if (!college) return res.status(404).json({ success: false, message: "College not found" });

  const facility = await Facility.findOne({ _id: facilityId, collegeId: college._id  });
  if (!facility) {
    return res.status(404).json({ message: "Facility not found" });
  }

  const imageFiles = req.files?.images || [];

  if (!imageFiles.length) {
    return res.status(400).json({ message: "Images required" });
  }

  for (const file of imageFiles) {
    const url = await uploadToS3(file, "facility/");
    facility.images.push({ url });
  }

  await facility.save();

  successHandler(res, facility, "Images added", 200, "Success");
};

const deleteFacilityImage = async (req, res) => {
  const { id: userId } = req.user;
  const { facilityId, imageId } = req.params;

  const college = await College.findOne({ createdBy: userId });
  if (!college) return res.status(404).json({ success: false, message: "College not found" });
  
  const facility = await Facility.findOne({ _id: facilityId, collegeId: college._id  });
  if (!facility) {
    return res.status(404).json({ message: "Facility not found" });
  }

  const image = facility.images.id(imageId);

  if (!image) {
    return res.status(404).json({ message: "Image not found" });
  }

  await deleteFromS3(image.url);

  image.deleteOne();

  await facility.save();

  successHandler(res, facility, "Image deleted", 200, "Success");
};

const deleteFacility = async (req, res) => {
  const { id: userId } = req.user;
  const { id: facilityId } = req.params;

  const college = await College.findOne({ createdBy: userId });
  if (!college) return res.status(404).json({ success: false, message: "College not found" });
  
  const facility = await Facility.findOne({ _id: facilityId, collegeId: college._id });

  if (!facility) {
    return res.status(404).json({ message: "Facility not found" });
  }

  if (facility.images.length > 0) {
    return res.status(400).json({
      message: "Remove all images first",
    });
  }

  if (facility.icon) {
    await deleteFromS3(facility.icon);
  }

  await Facility.findByIdAndDelete(facilityId);

  successHandler(res, {}, "Facility deleted", 200, "Success");
};


module.exports = {
  createFacility,
  getAllFacilities,
  getSingleFacility,
  updateFacilityDetails,
  addFacilityImages,
  deleteFacilityImage,
  deleteFacility,
};