const { CourseMaster } = require("../../model/courseMaster");
const { CollegeCourse } = require("../../model/collegeCourse");
const { CollegeBranch } = require("../../model/collegeBranch");

const getCollegeCourses = async (req, res) => {
  const { collegeId } = req.params;
  const { page = 1, limit = 10, isActive } = req.query;

  const filter = { collegeId };

  if (isActive !== undefined) {
    filter.isActive = isActive === "true";
  }

  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    CollegeCourse.find(filter)
      .populate("courseMasterId", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),

    CollegeCourse.countDocuments(filter),
  ]);

  const formattedData = data.map((item) => ({
    _id: item._id,
    collegeId: item.collegeId,
    courseId: item.courseMasterId?._id || null,
    courseName: item.courseMasterId?.name || null,
    duration: item.duration,
    months: item.months,
    isActive: item.isActive,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  }));

  res.json({
    success: true,
    data: formattedData,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    },
  });
};

const createCollegeCourse = async (req, res) => {
  const { id: userId } = req.user;
  const { collegeId } = req.params;
  const { courseMasterId, duration, months } = req.body;

  const courseMaster = await CourseMaster.findById(courseMasterId);
  if (!courseMaster) {
    return res.status(404).json({ success: false, message: "Course not found" });
  }

  const exists = await CollegeCourse.findOne({ collegeId, courseMasterId });

  if (exists) {
    return res.status(400).json({ success: false, message: "Course already added" });
  }

  const course = await CollegeCourse.create({
    collegeId,
    courseMasterId,
    duration,
    months,
    createdBy: userId,
  });

  res.status(201).json({ success: true, data: course });
};

const updateCollegeCourse = async (req, res) => {
  const { collegeId, courseId } = req.params;
  const { courseMasterId, duration, months, isActive } = req.body;

  const course = await CollegeCourse.findOne({ _id: courseId, collegeId });

  if (!course) {
    return res.status(404).json({ success: false, message: "Course not found in this college" });
  }

  // If courseMasterId is changing → check duplicate
  if (courseMasterId && !course.courseMasterId.equals(courseMasterId)) {
    const exists = await CollegeCourse.findOne({ collegeId, courseMasterId });

    if (exists) {
      return res.status(400).json({ success: false, message: "Course already exists" });
    }

    course.courseMasterId = courseMasterId;
  }

  if (duration !== undefined) course.duration = duration;
  if (months !== undefined) course.months = months;
  if (isActive !== undefined) course.isActive = isActive;

  await course.save();

  res.json({ success: true, data: course });
};

const deleteCollegeCourse = async (req, res) => {
  const { collegeId, courseId } = req.params;

  const course = await CollegeCourse.findOne({ _id: courseId, collegeId });

  if (!course) {
    return res.status(404).json({ success: false, message: "Course not found in this college" });
  }

  // Check if any branch is linked
  const branchExists = await CollegeBranch.exists({ collegeCourseId: courseId });

  if (branchExists) {
    return res.status(400).json({
      success: false,
      message: "Cannot delete course. Branches are associated with this course",
    });
  }

  await CollegeCourse.deleteOne({ _id: courseId });

  res.json({
    success: true,
    message: "Course deleted successfully",
  });
};

module.exports = {
  createCollegeCourse,
  updateCollegeCourse,
  getCollegeCourses,
  deleteCollegeCourse,
};
