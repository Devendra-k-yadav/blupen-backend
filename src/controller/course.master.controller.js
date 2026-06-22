const { CourseMaster } = require("../model/courseMaster");


const getCourses = async (req, res) => {
  let { search = "" } = req.query;

  const filter = {
    isActive: true,
    ...(search && {
      name: { $regex: search, $options: "i" },
    }),
  };

  const courses = await CourseMaster.find(filter)
    .sort({ name: 1 })
    .lean();

  const formattedCourses = courses.map((course) => ({
    _id: course._id,
    name: course.name,
    duration: course.duration,
    months: course.months,
    createdAt: course.createdAt,
  }));

  res.json({
    success: true,
    data: formattedCourses,
  });
};


module.exports = {
  getCourses,
};
