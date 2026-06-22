const mongoose = require("mongoose");

const apiLogSchema = new mongoose.Schema(
  {
    // Request Info
    method: { type: String, required: true }, // GET, POST, PUT, DELETE
    endpoint: { type: String, required: true }, // /api/super-admin/get-all-system-settings
    baseUrl: { type: String }, // /api/super-admin

    // User Info
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "auth",
      default: null,
    }, // null for public routes
    userRole: { type: String, default: null }, // superadmin, college_admin etc
    isProtected: { type: Boolean, default: false }, // protected route or public

    // Request Details
    ipAddress: { type: String }, // client IP
    userAgent: { type: String }, // browser/device info
    requestBody: { type: Object, default: {} }, // sanitized body (no passwords)
    queryParams: { type: Object, default: {} }, // req.query

    // Response Info
    statusCode: { type: Number }, // 200, 400, 404, 500
    status: {
      type: String,
      enum: ["success", "failure", "error"],
      default: "success",
    },
    responseTime: { type: Number }, // in milliseconds
    errorMessage: { type: String, default: null }, // error message if failed

    // Metadata
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

// indexes for faster querying
apiLogSchema.index({ userId: 1 });
apiLogSchema.index({ endpoint: 1 });
apiLogSchema.index({ timestamp: -1 });
apiLogSchema.index({ status: 1 });
apiLogSchema.index({ statusCode: 1 });

module.exports = { ApiLog: mongoose.model("ApiLog", apiLogSchema) };
