const { Schema, model, default: mongoose } = require("mongoose");

const FacultySchema = new Schema(
  {
    facultyId: { type: String, required: true },
    collegeId: {
      type: Schema.Types.ObjectId,
      ref: "universities",
    },
    first_name: {
      type: String,
      required: true,
    },
    last_name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      unique: true,
      match: [/\S+@\S+\.\S+/, "Please enter a valid email address"],
    },
    phone_number: {
      type: String,
      match: [/^\d{10}$/, "Please enter a valid phone number"],
    },
    designation: {
      type: String,
      enum: [
    "Professor",
    "Associate Professor",
    "Assistant Professor",
    "Senior Lecturer",
    "Lecturer",
    "Junior Lecturer",
    "Visiting Professor",
    "Adjunct Professor",
    "Guest Lecturer",
    "Research Scholar",
    "Head of Department",
    "Dean",
    "Principal",
    "Director",
    "Lab Instructor",
    "Teaching Assistant",
  ],
    },
    qualifications: {
      degree: {
        type: String,
        
      },
      university: {
        type: String,
        
      },
      year_of_passing: {
        type: Number,
        
      },
    },
    experience:{
      type:Number
    },
    gender:{
      type:String,
      enum:["Male","Female"],
      
    },
    department: {
      type: String,
    },
    status: {
      type: String,
      enum: ["Active", "Inactive", "On Leave"],
      default: "Active",
    },
    facultyImage:{
      type:String
    },
    departmentInfo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branchnames",
    },
    courseInfo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
    },
  },
  { timestamps: true }
);

const FacultyModel = model("Facultydetails", FacultySchema);

module.exports = FacultyModel;
