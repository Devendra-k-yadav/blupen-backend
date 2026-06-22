const { isValidObjectId } = require("mongoose");
const { State } = require("../model/state");
const { City } = require("../model/city");

const getAllStates = async (req, res) => {
  const { search } = req.query;

  let filter = {};

  if (search) {
    filter = {
      name: { $regex: search, $options: "i" },
    };
  }

  const states = await State.find(filter).select("name stateCode");

  res.json({ success: true, data: states });
};

const getCitiesByState = async (req, res) => {
  const { stateId, search } = req.query;

  if (!stateId) {
    return res.status(400).json({ success: false, message: "stateId is required" });
  }

  const stateIds = stateId
    .split(",")
    .map((id) => id.trim())
    .filter((id) => isValidObjectId(id))
  
  if (!stateIds.length) {
    return res.status(400).json({ success: false, message: "Invalid stateIds" });
  }

  let filter = {
    stateId: { $in: stateIds },
  };

  if (search) {
    filter.name = { $regex: search, $options: "i" };
  }

  const cities = await City.find(filter)
    .select("name stateId")
    .lean();

  res.json({ success: true, data: cities });
};

module.exports = {
  getAllStates,
  getCitiesByState,
};
