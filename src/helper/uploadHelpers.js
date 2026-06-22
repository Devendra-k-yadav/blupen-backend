const crypto = require("crypto");
const createS3Client = require("../config/s3");
const { PutObjectCommand, DeleteObjectCommand } = require("@aws-sdk/client-s3");

const randomString = (bytes = 16) => crypto.randomBytes(bytes).toString("hex");

const uploadToS3 = async (file, folder = "home/") => {
  const fileName = `${folder}/${randomString()}-${file.originalname}`;

  const params = {
    Bucket: process.env.AWS_S3_BUCKET,
    Key: fileName,
    Body: file.buffer,
    ContentType: file.mimetype,
    ACL: "public-read",
  };

  try {
    const s3 = createS3Client();
    await s3.send(new PutObjectCommand(params));

    const result = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${params.Key}`;
    return result;
  } catch (error) {
    throw new Error(`S3 upload failed: ${error.message}`);
  }
};

const deleteFromS3 = async (url) => {
  const bucket = process.env.AWS_S3_BUCKET;
  const region = process.env.AWS_REGION;

  const baseUrl = `https://${bucket}.s3.${region}.amazonaws.com/`;

  const key = url.replace(baseUrl, "");

  if (!key || key === url) {
    const parts = url.split(".amazonaws.com/");
    key = parts[1];
  }

  if (!key) {
    return res.status(400).json({ success: false, message: "Failed to extract S3 key from URL" });
  }

  const params = {
    Bucket: bucket,
    Key: key,
  };

  const s3 = createS3Client();
  await s3.send(new DeleteObjectCommand(params));
};

module.exports = { uploadToS3, randomString, deleteFromS3 };
