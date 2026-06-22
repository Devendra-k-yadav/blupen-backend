const jwt = require("jsonwebtoken");
const { Schema, model } = require("mongoose");
const { Token } = require("./token");

const userSchema = new Schema(
  {
    userId: {
      type: String,
      unique: true,
      trim: true,
    },

    name: {
      type: String,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
    },

    phone: {
      type: String,
      match: /^[0-9]{10}$/,
      unique: true,
      sparse: true,
    },

    password: {
      type: String,
      minlength: 6,
      maxlength: 1024,
    },

    imageUrl: {
      type: String,
      trim: true,
    },

    // PLATFORM ROLE (GLOBAL)
    role: {
      type: String,
      enum: ["user", "admin", "super_admin"],
      default: "user",
      index: true,
    },

    permissionVersion: {
      type: Number,
      default: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },

    lastLoginAt: Date,

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

userSchema.methods.generateAccessToken = function () {
  const payload = {
    id: this._id,
    role: this.role,
    permissionVersion: this.permissionVersion,
  };

  return jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: "15m",
  });
};

userSchema.methods.generateRefreshToken = async function () {
  const payload = {
    id: this._id,
    role: this.role,
    permissionVersion: this.permissionVersion,
  };

  const token = jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: "15d",
  });

  await Token.create({ userId: this._id, token });

  return token;
};

module.exports = { User: model("User", userSchema) };
