const { CourseMaster } = require("../../model/courseMaster");
const { BranchMaster } = require("../../model/branchMaster");
const { CollegeCourse } = require("../../model/collegeCourse");

const createCourse = async (req, res) => {
  const { name, duration, months } = req.body;

  const exists = await CourseMaster.findOne({ name });
  if (exists) {
    return res.status(400).json({ success: false, message: "Course already exists" });
  }

  const course = await CourseMaster.create({ name, duration, months });

  res.json({ success: true, data: course });
};

const getCourses = async (req, res) => {
  let { page = 1, limit = 10, search = "" } = req.query;

  page = parseInt(page);
  limit = parseInt(limit);

  const skip = (page - 1) * limit;

  const filter = {
    isActive: true,
    ...(search && {
      name: { $regex: search, $options: "i" },
    }),
  };

  const total = await CourseMaster.countDocuments(filter);

  const courses = await CourseMaster.find(filter)
    .sort({ name: 1 })
    .skip(skip)
    .limit(limit)
    .lean();

  // Get branch counts (aggregation)
  const courseIds = courses.map((c) => c._id);

  const branchCounts = await BranchMaster.aggregate([
    {
      $match: {
        courseId: { $in: courseIds },
        isActive: true,
      },
    },
    {
      $group: {
        _id: "$courseId",
        count: { $sum: 1 },
      },
    },
  ]);

  const branchCountMap = {};
  branchCounts.forEach((b) => {
    branchCountMap[b._id.toString()] = b.count;
  });

  // Format response
  const formattedCourses = courses.map((course) => {
    const idStr = course._id.toString();

    return {
      id: idStr.slice(-10),
      _id: course._id,
      name: course.name,
      duration: course.duration,
      months: course.months,
      branchCount: branchCountMap[idStr] || 0,
      applicationCount: 0, // static
      createdAt: course.createdAt,
    };
  });

  res.json({
    success: true,
    data: formattedCourses,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
};

const getCourseById = async (req, res) => {
  const { id: courseId } = req.params;

  const course = await CourseMaster.findById(courseId);
  if (!course) return res.status(404).json({ success: false, message: "course master not found" });

  res.json({ success: true, data: course });
};

const updateCourse = async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;

  if (name) {
    const existing = await CourseMaster.findOne({ name: new RegExp(`^${name.trim()}$`, "i"), _id: { $ne: id } });

    if (existing) {
      return res.status(400).json({ success: false, message: "Course name already exists" });
    }
  }

  const course = await CourseMaster.findByIdAndUpdate(
    id,
    { $set: req.body },
    { new: true }
  );

  if (!course) {
    return res.status(404).json({ success: false, message: "Course not found" });
  }

  res.json({ success: true, data: course });
};

const deleteCourse = async (req, res) => {
  const { id } = req.params;

  // Check dependencies
  const [branches, collegeCourses] = await Promise.all([
    BranchMaster.findOne({ courseId: id }),
    CollegeCourse.findOne({ courseMasterId: id })
  ]);

  if (branches || collegeCourses) {
    return res.status(400).json({
      success: false,
      message: "Cannot delete course. It is associated with branches or colleges.",
    });
  }

  // Hard delete
  const course = await CourseMaster.findByIdAndDelete(id);

  if (!course) {
    return res.status(404).json({ success: false, message: "Course not found" });
  }

  res.json({
    success: true,
    message: "Course deleted successfully",
  });
};

module.exports = {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
};
