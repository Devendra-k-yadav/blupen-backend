const { College } = require("../../model/college");
const { Accreditation } = require("../../model/accreditation");
const createS3Client = require("../../config/s3");
const { PutObjectCommand, DeleteObjectCommand } = require("@aws-sdk/client-s3");

const updateCollege = async (req, res) => {
  const { id } = req.params;
  const { id: userId } = req.user;

  const allowedUpdates = { ...req.body };

  if (allowedUpdates.about && Object.keys(allowedUpdates.about).length === 0) {
    delete allowedUpdates.about;
  }

  delete allowedUpdates.createdBy;
  delete allowedUpdates.isDeleted;

  // If user is updating code → check duplicate
  if (allowedUpdates.code) {
    allowedUpdates.code = allowedUpdates.code.toUpperCase().trim();

    const existing = await College.findOne({
      code: allowedUpdates.code,
      _id: { $ne: id },
      isDeleted: false,
    });

    if (existing) {
      return res.status(400).json({ success: false, message: "College code already exists" });
    }
  }

  // Update with ownership check
  const college = await College.findOneAndUpdate(
    {
      _id: id,
      createdBy: userId,
      isDeleted: false,
    },
    { $set: allowedUpdates },
    { new: true },
  );

  if (!college) {
    return res.status(404).json({ success: false, message: "College not found or unauthorized" });
  }

  res.json({ success: true, data: college });
};

const getMyCollege = async (req, res) => {
  const { id: userId } = req.user;

  const college = await College.findOne({ isDeleted: false, createdBy: userId }).sort({ createdAt: -1 });

  if (!college) {
    return res.status(404).json({ success: false, message: "College not found" });
  }

  const accreditations = await Accreditation.find({ collegeId: college._id }).sort({ createdAt: -1 });

  const collegeObj = college.toObject();
  collegeObj.accreditations = accreditations;

  res.json({ success: true, data: collegeObj });
};

const deleteCollege = async (req, res) => {
  const { id } = req.params;
  const { id: userId } = req.user;

   // Update with ownership check
  const college = await College.findOneAndUpdate(
    {
      _id: id,
      createdBy: userId,
      isDeleted: false,
    },
    { $set: { isDeleted: true, isActive: false } },
    { new: true },
  );

  if (!college) {
    return res.status(404).json({ success: false, message: "College not found or unauthorized" });
  }

  res.json({ success: true, message: "College deleted successfully" });
};

const uploadCollegeMedia = async (req, res) => {
  const { id } = req.params;
  const { id: userId } = req.user;

  const college = await College.findOne({
    _id: id,
    createdBy: userId,
    isDeleted: false,
  });

  if (!college) {
    return res.status(404).json({ success: false, message: "College not found or unauthorized" });
  }

  const s3 = createS3Client();

  const files = req.files || {};

  const uploadFile = async (file, folder) => {
    const fileName = `colleges/${userId}/${folder}/${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`;

    const params = {
      Bucket: process.env.AWS_S3_BUCKET,
      Key: fileName,
      Body: file.buffer,
      ContentType: file.mimetype,
      ACL: "public-read",
    };

    await s3.send(new PutObjectCommand(params));

    return `https://${params.Bucket}.s3.${process.env.AWS_REGION}.amazonaws.com/${params.Key}`;
  };

  // 🔥 Upload individually if exists
  if (files.logo) {
    college.logo = await uploadFile(files.logo[0], "logo");
  }

  if (files.bannerImage) {
    college.bannerImage = await uploadFile(files.bannerImage[0], "banner");
  }

  if (files.brochure) {
    college.brochure = await uploadFile(files.brochure[0], "brochure");
  }

  await college.save();

  res.json({
    success: true,
    data: {
      logo: college.logo,
      bannerImage: college.bannerImage,
      brochure: college.brochure,
    },
  });
};

const deleteCollegeMedia = async (req, res) => {
  const { id } = req.params;
  const { id: userId } = req.user;
  const { fields } = req.body; // ["logo", "bannerImage"]

  const allowedFields = ["logo", "bannerImage", "brochure"];

  if (!fields || !Array.isArray(fields) || fields.length === 0) {
    return res.status(400).json({ success: false, message: "fields must be a non-empty array" });
  }

  const invalidFields = fields.filter((f) => !allowedFields.includes(f));

  if (invalidFields.length > 0) {
    return res.status(400).json({ success: false, message: `Invalid fields: ${invalidFields.join(", ")}` });
  }

  const college = await College.findOne({ _id: id, createdBy: userId, isDeleted: false });

  if (!college) {
    return res.status(404).json({ success: false, message: "College not found or unauthorized" });
  }

  const s3 = createS3Client();

  const deleteFromS3 = async (url) => {
    if (!url) return;

    const key = url.split(".amazonaws.com/")[1];

    await s3.send(
      new DeleteObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET,
        Key: key,
      })
    );
  };

  for (const field of fields) {
    if (college[field]) {
      await deleteFromS3(college[field]);
      college[field] = null;
    }
  }

  await college.save();

  res.json({ success: true, message: "Media deleted successfully" });
};

const addAccreditation = async (req, res) => {
  const { id: collegeId } = req.params;
  const { id: userId } = req.user;

  const college = await College.findOne({ _id: collegeId, createdBy: userId, isDeleted: false });

  if (!college) {
    return res.status(404).json({ success: false, message: "College not found or unauthorized" });
  }

  const s3 = createS3Client();

  let certificateUrl = null;

  // file upload (optional)
  if (req.file) {
    const key = `colleges/${userId}/accreditation/${Date.now()}-${req.file.originalname}`;

    await s3.send(
      new PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET,
        Key: key,
        Body: req.file.buffer,
        ContentType: req.file.mimetype,
        ACL: "public-read",
      })
    );

    certificateUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
  }

  const accreditation = await Accreditation.create({
    ...req.body,
    collegeId,
    accreditationCertificate: certificateUrl,
  });

  res.json({ success: true, data: accreditation });
};

const deleteAccreditation = async (req, res) => {
  const { accreditationId } = req.params;
  const { id: userId } = req.user;

  const accreditation = await Accreditation.findById(accreditationId).populate("collegeId");

  if (!accreditation || accreditation.collegeId.createdBy.toString() !== userId) {
    return res.status(404).json({ success: false, message: "Not found or unauthorized" });
  }

  const s3 = createS3Client();

  // delete file if exists
  if (accreditation.accreditationCertificate) {
    const key = accreditation.accreditationCertificate.split(".amazonaws.com/")[1];

    await s3.send(
      new DeleteObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET,
        Key: key,
      })
    );
  }

  await accreditation.deleteOne();

  res.json({ success: true, message: "Accreditation deleted successfully" });
};

module.exports = {
  updateCollege,
  getMyCollege,
  deleteCollege,
  uploadCollegeMedia,
  deleteCollegeMedia,
  addAccreditation,
  deleteAccreditation
};
