const { Schema, model } = require("mongoose");

const authSchema = new Schema(
  {
    mobileNumber: { type: String },
    userName: { type: String },
    email: { type: String, required: true },
    password: { type: String, required: true },
    affiliatedUniversity: { type: String }, //unused
    otp: { type: String },
    resetPasswordOTP: { type: String },
    resetPasswordOTPExpiry: { type: Date },
    isVerified: { type: Boolean, default: false },
    role: {
      type: String,
      enum: ["institute", "superadmin", "college_admin", "college_user"],
      required: true,
      default: "college_admin",
    },
    collegeName: { type: Schema.Types.ObjectId, ref: "universities" },
    adminName: {
      type: String,
    },
    adminDesignation: {
      type: String,
    },
    logo: { type: String }, //unused
    accreditationCertificate: { type: String }, //unused
    userPermissions: [],
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "auth",
      required: function () {
        return this.role === "college_user";
      },
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    failedattempts: { type: Number, default: 0 },
    blockedUntil: { type: Date, default: null },
    isActive: { type: Boolean, default: false },
    maintenanceMode: {
      type: Boolean,
      default: false,
      select: function () {
        return this.role === "superadmin";
      },
    },
    termsAndConditions: {
      type: String,
      select: function () {
        return this.role === "superadmin";
      },
    },
    privacyPolicies: {
      type: String,
      select: function () {
        return this.role === "superadmin";
      },
    },
    supportEmail: {
      type: String,
      select: function () {
        return this.role === "superadmin";
      },
    },
    customerCarePhoneNumber: {
      type: Number,
      select: function () {
        return this.role === "superadmin";
      },
    },
  },
  { timestamps: true },
);

authSchema.methods.hasPermission = function (moduleName, actionName) {
  if (this.role === "superadmin" || this.role === "college_admin") {
    return true;
  }

  const modulePermission = this.userPermissions.find(
    (p) => p.moduleId && (p.moduleId.name === moduleName || p.moduleId.toString() === moduleName),
  );

  if (!modulePermission) return false;

  const action = modulePermission.permissions.find((a) => a.actionName === actionName);
  return action && action.granted;
};

authSchema.statics.checkPermission = function (moduleName, actionName) {
  return function (req, res, next) {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (req.user.hasPermission(moduleName, actionName)) {
      next();
    } else {
      return res.status(403).json({ message: "Forbidden: Insufficient permissions" });
    }
  };
};

const Auth = model("auth", authSchema);

module.exports = Auth;
