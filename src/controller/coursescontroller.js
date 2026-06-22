const commonHelper = require("../helper/commonHelper");
const courses = require("../model/collegecourses");
const { successHandler } = require("../utils/utils");

const getallcourses = async (req, res, next) => {
  try {
    const allcourses = await commonHelper.find(courses, {}, {});

    if (allcourses?.data?.length) {
      const uniqueCourses = allcourses?.data?.filter(
        (value, index, self) =>
          index ===
          self.findIndex((course) => course.courseType === value.courseType)
      );
      // If uniqueCourses is an array of objects
      const transformedCourses = uniqueCourses.map((course) => {
        const { courseType,_id, ...restCourses } = course;
        return {
          ...restCourses,
          courseName: courseType,
          id:_id
        };
      });

      successHandler(res, transformedCourses);
    }
  } catch (error) {
    next(error);
    // return res.status(500).json({
    //   status: 500,
    //   message: "Something Went Wrong",
    //   error: error?.message,
    // });
  }
};

module.exports = { getallcourses };
