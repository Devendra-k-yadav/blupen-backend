const { College } = require("../../model/college");
const { Accreditation } = require("../../model/accreditation");

const getAllColleges = async (req, res) => {
  const {
    page = 1,
    limit = 10,
    status,
    isActive,
    search = "",
  } = req.query;

  const query = {};

  if (status) query.status = status;
  
  if (isActive !== undefined) {
    query.isActive = isActive === "true";
  }

  if (search.trim()) {
    query.$or = [
      { name: { $regex: search.trim(), $options: "i" } },
      { code: { $regex: search.trim(), $options: "i" } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);

  const colleges = await College.find(query)
    .select("name code status isActive createdAt contact.address.city contact.admissions.phone")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  const total = await College.countDocuments(query);

  res.json({
    success: true,
    data: colleges,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    },
  });
};

const updateCollegeStatus = async (req, res) => {
  const { id: userId } = req.user;
  const { id: collegeId } = req.params;
  const { status, rejectionReason } = req.body;

  const college = await College.findById(collegeId);

  if (!college) {
    return res.status(404).json({ success: false, message: "College not found" });
  }

  if (status === "approved") {
    college.status = "approved";
    college.isActive = true;
    college.approvedBy = userId;
    college.approvedAt = new Date();
    college.rejectionReason = null;
  }

  if (status === "rejected") {
    if (!rejectionReason) {
      return res.status(400).json({ success: false, message: "Rejection reason is required" });
    }

    college.status = "rejected";
    college.isActive = false;
    college.rejectionReason = rejectionReason;
    college.approvedBy = userId;
    college.approvedAt = new Date();
  }

  await college.save();

  res.json({
    success: true,
    message: `College ${status} successfully`,
  });
};

const getCollegeById = async (req, res) => {
  const { id } = req.params;

  const college = await College.findOne({ _id: id, isDeleted: false });

  if (!college) {
    return res.status(404).json({ success: false, message: "College not found" });
  }

  const accreditations = await Accreditation.find({ collegeId: college._id }).sort({ createdAt: -1 });

  const collegeObj = college.toObject();
  collegeObj.accreditations = accreditations;

  res.json({ success: true, data: collegeObj });
};

module.exports = {
  getCollegeById,
  getAllColleges,
  updateCollegeStatus,
};