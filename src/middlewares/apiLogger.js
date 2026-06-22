const { ApiLog } = require("../model/apiLog")

const SENSITIVE_FIELDS = ["password", "confirmPassword", "otp", "token"];

const sanitizeBody = (body) => {
  if (!body || typeof body !== "object") return {};
  const sanitized = { ...body };
  SENSITIVE_FIELDS.forEach((field) => {
    if (sanitized[field]) sanitized[field] = "***";
  });
  return sanitized;
};

const getStatus = (statusCode) => {
  if (statusCode >= 200 && statusCode < 300) return "success";
  if (statusCode >= 400 && statusCode < 500) return "failure";
  return "error";
};

const apiLogger = (req, res, next) => {
  const startTime = Date.now();

  // hook into res.json to capture response
  const originalJson = res.json.bind(res);
  res.json = (body) => {
    res._responseBody = body;
    return originalJson(body);
  };

  res.on("finish", async () => {
    try {
      const statusCode = res.statusCode;
      const responseTime = Date.now() - startTime;
      const isProtected = !!req.user;               // if req.user exists = protected route

      await ApiLog.create({
        method: req.method,
        endpoint: req.originalUrl,
        baseUrl: req.baseUrl,
        userId: req.user?.id || null,
        userRole: req.user?.role || null,
        isProtected,
        ipAddress: req.headers["x-forwarded-for"] || req.socket.remoteAddress,
        userAgent: req.headers["user-agent"],
        requestBody: sanitizeBody(req.body),
        queryParams: req.query,
        statusCode,
        status: getStatus(statusCode),
        responseTime,
        errorMessage: statusCode >= 400 ? res._responseBody?.message || null : null,
        timestamp: new Date(),
      });
    } catch (err) {
      console.error("ApiLogger Error:", err.message); // never block the request
    }
  });

  next();
};

module.exports = { apiLogger };