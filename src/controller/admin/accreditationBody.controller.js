const { AccreditationBody } = require("../../model/accreditationBody");

const createAccreditationBody = async (req, res) => {
  const { name, code } = req.body;

  const exists = await AccreditationBody.findOne({ name });
  if (exists) {
    return res.status(400).json({ success: false, message: "Accreditation body already exists" });
  }

  const body = await AccreditationBody.create({
    ...req.body,
    code: code?.toUpperCase(),
  });

  res.json({ success: true, data: body });
};

const getAccreditationBodies = async (req, res) => {
  const { isActive } = req.query;

  let filter = {};
  if (isActive !== undefined) {
    filter.isActive = isActive === "true";
  }

  const bodies = await AccreditationBody.find(filter)
    .select("name code description isActive")
    .sort({ name: 1 });

  res.json({
    success: true,
    data: bodies,
  });
};

const getAccreditationBodyById = async (req, res) => {
  const { id } = req.params;

  const body = await AccreditationBody.findById(id);

  if (!body) {
    return res.status(404).json({ success: false, message: "Accreditation body not found" });
  }

  res.json({ success: true, data: body });
};

const updateAccreditationBody = async (req, res) => {
  const { id } = req.params;
  const { name, code } = req.body;

  if (name) {
    const exists = await AccreditationBody.findOne({ name, _id: { $ne: id } });

    if (exists) {
      return res.status(400).json({ success: false, message: "Accreditation body already exists" });
    }
  }

  const body = await AccreditationBody.findByIdAndUpdate(
    id,
    {
      ...req.body,
      ...(code && { code: code.toUpperCase() }),
    },
    { new: true },
  );

  if (!body) {
    return res.status(404).json({ success: false, message: "Accreditation body not found" });
  }

  res.json({ success: true, data: body });
};

const deleteAccreditationBody = async (req, res) => {
  const { id } = req.params;

  const body = await AccreditationBody.findByIdAndDelete(id);

  if (!body) {
    return res.status(404).json({ success: false, message: "Accreditation body not found" });
  }

  res.json({
    success: true,
    message: "Accreditation body deleted",
  });
};


module.exports = {
  createAccreditationBody,
  updateAccreditationBody,
  getAccreditationBodies,
  deleteAccreditationBody,
  getAccreditationBodyById,
};