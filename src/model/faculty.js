const mongoose = require("mongoose");
const { Schema } = mongoose;

// Define the Faculty schema
const facultySchema = new Schema(
  {
    name: { type: String, required: true },
    phone_number: {
      type: String,
      required: true,
      match: [/^\d{10}$/, "Please enter a valid phone number"],
    },
    designation: { 
      type: String, 
      required: true,
      enum: ["Professor", "Associate Professor", "Assistant Professor", "Lecturer"]
    },
    department: { 
      type: String, 
      required: true,
      enum: [
        "Computer Science", 
        "Mechanical Engineering", 
        "Electrical Engineering", 
        "Civil Engineering", 
        "Law", 
        "Business Administration", 
        "Mathematics", 
        "Biology"
      ]
    },
    profilePicture: { type: String, required: true },
    email: { 
      type: String, 
      required: true, 
      unique: true, 
    },
    status: {
      type: String,
      enum: ["Active", "Inactive", "On Leave"],
      default: "Active",
    },
    qualifications: 
      {
        degree: {
          type: String,
          required: true,
        },
        university: {
          type: String,
          required: true,
        },
        year_of_passing: {
          type: Number,
          required: true,
        },
      },
  },
  {
    timestamps: true,
  }
);


const Faculty = mongoose.model("Faculty", facultySchema);

module.exports = Faculty;