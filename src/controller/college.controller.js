const { College } = require("../model/college");
const { Accreditation } = require("../model/accreditation");

const getAllColleges = async (req, res) => {
  const { page = 1, limit = 10, search = "" } = req.query;

  const query = {
    isActive: true,
    status: "approved"
  };

  if (search.trim()) {
    query.$or = [
      { name: { $regex: search.trim(), $options: "i" } },
      { code: { $regex: search.trim(), $options: "i" } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);

  const colleges = await College.find(query)
    .select("name code createdAt contact.address.city contact.admissions.phone")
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

const getCollegeById = async (req, res) => {
  const { id } = req.params;

  const college = await College.findOne({ _id: id, isDeleted: false }).select("-status -rejectionReason -createdBy -approvedBy");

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
};