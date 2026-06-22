const { Counter } = require("../model/counter");

const getNextSequence = async (type) => {
  const counter = await Counter.findOneAndUpdate(
    { type },
    { $inc: { count: 1 } },
    { new: true, upsert: true },
  );

  return counter.count;
};

module.exports = getNextSequence;
