const getNextSequence = require("./counter.util");

const generateCustomId = async ({ type, prefix, collegeName }) => {
  const sequence = await getNextSequence(type);

  let collegeCode = "";

  if (collegeName) {
    const words = collegeName.trim().split(/\s+/);

    if (words.length === 1) {
      // Single word → first 3 letters
      collegeCode = words[0].substring(0, 3).toUpperCase();
    } else {
      // Multiple words → first letter of each word (max 3)
      collegeCode = words
        .map((word) => word[0])
        .join("")
        .substring(0, 3)
        .toUpperCase();
    }
  }

  // Date YYMMDD
  const date = new Date().toISOString().slice(2, 10).replace(/-/g, "");

  const number = sequence.toString().padStart(3, "0");

  if (collegeCode) {
    return `${prefix}-${collegeCode}-${date}-${number}`;
  }

  return `${prefix}-${date}-${number}`;
};

module.exports = generateCustomId;
