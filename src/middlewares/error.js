const { MulterError } = require("multer");

function error(err, req, res, next) {
  console.log(err);

  if (err instanceof SyntaxError && err.status === 400 && "body" in err)
    return res.status(400).json({ success: false, message: "Bad JSON syntax" });

  if (err instanceof MulterError) {
    if (err.code === "LIMIT_UNEXPECTED_FILE")
      return res.status(400).json({ success: false, message: "Invalid file format" });

    if (err.code === "LIMIT_FILE_SIZE")
      return res.status(400).json({ success: false, message: "file is too large" });

    if (err.code === "LIMIT_FILE_COUNT")
      return res.status(400).json({ success: false, message: "file limit reached" });
  }

  return res.status(500).json({ success: false, message: "Internal server error" });
}

module.exports = error;
