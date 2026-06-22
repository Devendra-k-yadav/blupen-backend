const { Schema, model } = require("mongoose");

const userProfileSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    preferredCourses: [
      {
        courseId: {
          type: Schema.Types.ObjectId,
          ref: "Course",
        },
        branchIds: [
          {
            type: Schema.Types.ObjectId,
            ref: "Branch",
          },
        ],
      },
    ],

    preferredLocations: [
      {
        stateId: {
          type: Schema.Types.ObjectId,
          ref: "State",
        },
        cityIds: [
          {
            type: Schema.Types.ObjectId,
            ref: "City",
          },
        ],
      },
    ],
  },
  { timestamps: true },
);

module.exports = model("UserProfile", userProfileSchema);
