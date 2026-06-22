const { Schema, model } = require("mongoose");

// Category Schema
const categorySchema = new Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    enum: ["Programming", "Design", "Business", "Other"],
  },
  description: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Video Schema
const videoSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: String,
  duration: {
    type: Number, // in seconds
    required: true,
  },
  fileUrl: {
    type: String,
    required: true,
  },
  isPreview: {
    type: Boolean,
    default: false,
  },
  course: {
    type: Schema.Types.ObjectId,
    ref: "institueCourse",
    required: true,
  },
  section: {
    type: Schema.Types.ObjectId,
    ref: "Section",
    required: true,
  },
  order: {
    type: Number,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Section Schema
const sectionSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  course: {
    type: Schema.Types.ObjectId,
    ref: "institueCourse",
    required: true,
  },
  order: {
    type: Number,
    required: true,
  },
  videos: [
    {
      type: Schema.Types.ObjectId,
      ref: "institueVideo",
    },
  ],
});

// Progress Tracking Schema
const progressSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "auth",
      required: true,
    },
    course: {
      type: Schema.Types.ObjectId,
      ref: "institueCourse",
      required: true,
    },
    completedVideos: [
      {
        type: Schema.Types.ObjectId,
        ref: "institueVideo",
      },
    ],
    lastWatchedVideo: {
      type: Schema.Types.ObjectId,
      ref: "institueVideo",
    },
    lastWatchedTime: Number,
    progressPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
  },
  { timestamps: true }
);

// Review Schema
const reviewSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "auth",
      required: true,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },
    comment: String,
    course: {
      type: Schema.Types.ObjectId,
      ref: "institueCourse",
      required: true,
    },
  },
  { timestamps: true }
);

// Course Schema
const courseSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    isPaid: {
      type: Boolean,
      default: false,
    },
    instructor: {
      type: Schema.Types.ObjectId,
      ref: "auth",
      required: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    thumbnail: {
      type: String,
      required: true,
    },
    previewVideo: {
      type: Schema.Types.ObjectId,
      ref: "institueVideo",
    },
    enrolledStudents: [
      {
        type: Schema.Types.ObjectId,
        ref: "users",
      },
    ],
    sections: [
      {
        type: Schema.Types.ObjectId,
        ref: "Section",
      },
    ],
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalDuration: {
      type: Number,
      default: 0,
    },
    // isSaved: {
    //   type: Boolean,
    //   default: false,
    // },
    // savedcourses: {
    //   type: Schema.Types.ObjectId,
    //   ref: "savedinstitutecourse",
    // },
    learningOutcomes: [
      {
        type: String,
        required: true,
      },
    ],
  },
  { timestamps: true }
);

courseSchema.index({ instructor: 1, createdAt: -1 });
videoSchema.index({ course: 1, section: 1 });
sectionSchema.index({ course: 1 });
reviewSchema.index({ course: 1, user: 1 });
progressSchema.index({ user: 1, course: 1 });

courseSchema.pre("save", async function (next) {
  if (this.isModified("sections")) {
    const sections = await Section.find({
      _id: { $in: this.sections },
    }).populate("videos");
    this.totalDuration = sections.reduce((acc, section) => {
      return (
        acc + section.videos.reduce((sum, video) => sum + video.duration, 0)
      );
    }, 0);
  }
  next();
});

const Category = model("Category", categorySchema);
const Video = model("institueVideo", videoSchema);
const Section = model("Section", sectionSchema);
const Progress = model("Progress", progressSchema);
const Review = model("institutecourseReview", reviewSchema);
const Course = model("institueCourse", courseSchema);

module.exports = {
  Category,
  Video,
  Section,
  Progress,
  Review,
  Course,
};
