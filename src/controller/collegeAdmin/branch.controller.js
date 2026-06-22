const { CollegeBranch } = require("../../model/collegeBranch");
const { BranchMaster } = require("../../model/branchMaster");
const { CollegeCourse } = require("../../model/collegeCourse");

const getCollegeBranches = async (req, res) => {
  const { collegeId } = req.params;
  const { page = 1, limit = 10, collegeCourseId, isActive } = req.query;

  const filter = {
    collegeId,
  };

  if (collegeCourseId) {
    filter.collegeCourseId = collegeCourseId;
  }

  if (isActive !== undefined) {
    filter.isActive = isActive === "true";
  }

  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    CollegeBranch.find(filter)
      .populate({ path: "branchMasterId", select: "name" })
      .populate({
        path: "collegeCourseId",
        populate: {
          path: "courseMasterId",
          select: "name",
        },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),

    CollegeBranch.countDocuments(filter),
  ]);

  const formatted = data.map((item) => ({
    _id: item._id,
    collegeId: item.collegeId,
    courseId: item.collegeCourseId?._id,
    courseName: item.collegeCourseId?.courseMasterId?.name,
    branchId: item.branchMasterId?._id,
    branchName: item.branchMasterId?.name,
    totalSeats: item.totalSeats,
    availableSeats: item.availableSeats,
    admission: item.admission,
    isActive: item.isActive,
    createdAt: item.createdAt,
  }));

  res.json({
    success: true,
    data: formatted,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    },
  });
};

const createCollegeBranch = async (req, res) => {
  const { collegeId } = req.params;
  const {
    collegeCourseId,
    branchMasterId,
    totalSeats,
    admission,
  } = req.body;

  const collegeCourse = await CollegeCourse.findOne({ _id: collegeCourseId, collegeId });

  if (!collegeCourse) {
    return res.status(404).json({ success: false, message: "Course not found in this college" });
  }

  const branchMaster = await BranchMaster.findById(branchMasterId);
  if (!branchMaster) {
    return res.status(404).json({ success: false, message: "Branch not found" });
  }

  if (!branchMaster.courseId.equals(collegeCourse.courseMasterId)) {
    return res.status(400).json({
      success: false,
      message: "Branch does not belong to selected course",
    });
  }

  const exists = await CollegeBranch.findOne({ collegeCourseId, branchMasterId });
  if (exists) {
    return res.status(400).json({ success: false, message: "Branch already added" });
  }

  const branch = await CollegeBranch.create({
    collegeId,
    collegeCourseId,
    branchMasterId,
    totalSeats,
    availableSeats: totalSeats,
    admission,
  });

  res.status(201).json({ success: true, data: branch });
};

const updateCollegeBranch = async (req, res) => {
  const { collegeId, branchId } = req.params;
  const {
    collegeCourseId,
    branchMasterId,
    totalSeats,
    isActive,
    admission,
  } = req.body;

  const branch = await CollegeBranch.findOne({ _id: branchId, collegeId });

  if (!branch) {
    return res.status(404).json({ success: false, message: "Branch not found in this college" });
  }

  let finalCourseId = branch.collegeCourseId;
  let finalBranchMasterId = branch.branchMasterId;

  if (collegeCourseId) finalCourseId = collegeCourseId;
  if (branchMasterId) finalBranchMasterId = branchMasterId;

  const branchMaster = await BranchMaster.findById(finalBranchMasterId);
  const course = await CollegeCourse.findById(finalCourseId);

  if (!branchMaster || !course) {
    return res.status(400).json({ success: false, message: "Invalid course or branch" });
  }

  if (!branchMaster.courseId.equals(course.courseMasterId)) {
    return res.status(400).json({
      success: false,
      message: "Branch does not belong to selected course",
    });
  }

  const exists = await CollegeBranch.findOne({
    collegeCourseId: finalCourseId,
    branchMasterId: finalBranchMasterId,
    _id: { $ne: branchId },
  });

  if (exists) {
    return res.status(400).json({ success: false, message: "Branch already exists" });
  }

  branch.collegeCourseId = finalCourseId;
  branch.branchMasterId = finalBranchMasterId;

  if (totalSeats !== undefined) branch.totalSeats = totalSeats;
  if (admission !== undefined) branch.admission = admission;
  if (isActive !== undefined) branch.isActive = isActive;

  await branch.save();

  res.json({ success: true, data: branch });
};

const deleteCollegeBranch = async (req, res) => {
  const { collegeId, branchId } = req.params;

  const branch = await CollegeBranch.findOne({ _id: branchId, collegeId });

  if (!branch) {
    return res.status(404).json({ success: false, message: "Branch not found" });
  }

  // Check applications exist
  // const applicationExists = await Application.exists({
  //   collegeBranchId: branchId,
  // });

  // if (applicationExists) {
  //   return res.status(400).json({
  //     success: false,
  //     message: "Cannot delete branch. Applications exist for this branch",
  //   });
  // }

  await CollegeBranch.deleteOne({ _id: branchId });

  res.json({
    success: true,
    message: "Branch deleted successfully",
  });
};


module.exports = {
  createCollegeBranch,
  updateCollegeBranch,
  getCollegeBranches,
  deleteCollegeBranch,
};
