const { CourseMaster } = require("../../model/courseMaster");
const { BranchMaster } = require("../../model/branchMaster");
const { CollegeBranch } = require("../../model/collegeBranch");
const { isValidObjectId } = require("mongoose");

const createBranch = async (req, res) => {
  const { courseId, name } = req.body;

  const course = await CourseMaster.findById(courseId);
  if (!course) {
    return res.status(400).json({ success: false, message: "Invalid courseId" });
  }

  const normalizedName = name.trim();

  const exists = await BranchMaster.findOne({ courseId, name: new RegExp(`^${normalizedName}$`, "i") });

  if (exists) {
    return res.status(400).json({
      success: false,
      message: "Branch already exists for this course",
    });
  }

  const branch = await BranchMaster.create({ courseId, name: normalizedName });

  res.json({ success: true, data: branch });
};

const getBranches = async (req, res) => {
  let { page = 1, limit = 10, search = "", courseId } = req.query;

  page = parseInt(page);
  limit = parseInt(limit);

  const skip = (page - 1) * limit;

  // Filter
  const filter = {
    isActive: true,
    ...(courseId && isValidObjectId(courseId) && { courseId }),
    ...(search && { name: { $regex: search, $options: "i" } }),
  };

  const total = await BranchMaster.countDocuments(filter);

  const branches = await BranchMaster.find(filter)
    .populate("courseId", "name") // optional
    .sort({ name: 1 })
    .skip(skip)
    .limit(limit)
    .lean();

  // Format response
  const formattedBranches = branches.map((branch) => {
    const idStr = branch._id.toString();

    return {
      id: idStr.slice(-10),
      _id: branch._id,
      name: branch.name,
      course: branch.courseId?.name || null,
      courseId: branch.courseId?._id || null,
      applicationCount: 0,
      createdAt: branch.createdAt,
    };
  });

  res.json({
    success: true,
    data: formattedBranches,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
};

const updateBranch = async (req, res) => {
  const { id } = req.params;
  const { name, courseId } = req.body;

  const existingBranch = await BranchMaster.findById(id);

  if (!existingBranch) {
    return res.status(404).json({ success: false, message: "Branch not found" });
  }

  let finalCourseId = existingBranch.courseId;

  if (courseId) {
    const courseExists = await CourseMaster.exists({ _id: courseId });

    if (!courseExists) {
      return res.status(400).json({ success: false, message: "Invalid courseId" });
    }

    finalCourseId = courseId;
  }

  if (name) {
    const normalizedName = name.trim();

    const duplicate = await BranchMaster.findOne({
      courseId: finalCourseId,
      name: new RegExp(`^${normalizedName}$`, "i"),
      _id: { $ne: id },
    });

    if (duplicate) {
      return res.status(400).json({ success: false, message: "Branch already exists for this course" });
    }

    req.body.name = normalizedName;
  }

  const branch = await BranchMaster.findByIdAndUpdate(id, { $set: req.body }, { new: true });

  res.json({ success: true, data: branch });
};

const deleteBranch = async (req, res) => {
  const { id } = req.params;

  const collegeBranch = await CollegeBranch.findOne({ branchMasterId: id });

  if (collegeBranch) {
    return res.status(400).json({
      success: false,
      message: "Cannot delete branch. It is associated with a college.",
    });
  }

  // Hard delete
  const branch = await BranchMaster.findByIdAndDelete(id);

  if (!branch) {
    return res.status(404).json({ success: false, message: "Branch not found" });
  }

  res.json({
    success: true,
    message: "Branch deleted successfully",
  });
};

module.exports = {
  createBranch,
  getBranches,
  updateBranch,
  deleteBranch,
};
