const { BranchMaster } = require("../model/branchMaster");
const { isValidObjectId } = require("mongoose");


const getBranches = async (req, res) => {
  let { search = "", courseId } = req.query;

  let courseFilter = {};

  // Handle multiple courseIds (comma-separated)
  if (courseId) {
    const courseIds = courseId
      .split(",")
      .map((id) => id.trim())
      .filter((id) => isValidObjectId(id));

    if (courseIds.length) {
      courseFilter = { courseId: { $in: courseIds } };
    }
  }

  const filter = {
    isActive: true,
    ...courseFilter,
    ...(search && { name: { $regex: search, $options: "i" } }),
  };

  const branches = await BranchMaster.find(filter)
    .select("name courseId createdAt")
    .populate("courseId", "name")
    .sort({ name: 1 })
    .lean();

  const formattedBranches = branches.map((branch) => ({
    _id: branch._id,
    name: branch.name,
    course: branch.courseId?.name || null,
    courseId: branch.courseId?._id || null,
    createdAt: branch.createdAt,
  }));

  res.json({ success: true, data: formattedBranches });
};


module.exports = {
  getBranches,
};