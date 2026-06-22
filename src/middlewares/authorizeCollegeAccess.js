const { isValidObjectId } = require("mongoose");
const { CollegeAccess } = require("../model/collegeAccess");


const checkCollegeAccess = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      const { id: userId } = req.user;

      const collegeId = req.params.collegeId || req.body.collegeId || req.query.collegeId;

      if (!collegeId) {
        return res.status(400).json({ success: false, message: "collegeId is required" });
      }

      if (!isValidObjectId(collegeId)) {
        return res.status(400).json({ success: false, message: "Invalid collegeId" });
      }

      const access = await CollegeAccess.findOne({
        userId,
        collegeId,
        isActive: true,
      }).lean();

      if (!access) {
        return res.status(403).json({ success: false, message: "No access to this college" });
      }

      if (allowedRoles.length && !allowedRoles.includes(access.role)) {
        return res.status(403).json({ success: false, message: "Insufficient permissions" });
      }

      req.collegeAccess = access;

      next();
    } catch (error) {
      next(error);
    }
  };
};


module.exports = checkCollegeAccess;
