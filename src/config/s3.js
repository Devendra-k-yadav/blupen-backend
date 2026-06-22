const { S3Client } = require("@aws-sdk/client-s3");

function s3() {
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID ;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

  return new S3Client({
    region:"ap-south-1",
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });
}

module.exports = s3;
