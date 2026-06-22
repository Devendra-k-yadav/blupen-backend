const jwt = require("jsonwebtoken");

const verifyOtpSessionToken = (expectedPurpose) => {
  return (req, res, next) => {
    const token = req.query.sessionToken || req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ success: false, message: "Session token is required" });
    }

    try {
      const payload = jwt.verify(token, process.env.OTP_SESSION_SECRET);

      if (expectedPurpose && payload.purpose !== expectedPurpose) {
        return res.status(403).json({ success: false, message: "Invalid token purpose" });
      }

      req.otpSession = payload;

      next();
    } catch (err) {
      return res.status(401).json({ success: false, message: "Invalid or expired session token"});
    }
  };
};

module.exports = verifyOtpSessionToken;
