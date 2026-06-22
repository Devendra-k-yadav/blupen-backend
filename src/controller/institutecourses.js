const { Course } = require("../model/videocourse");

const enrollcourse = async (req, res) => {
  try {
    const { userId } = req.user;
    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({
        message: "Course ID is required.",
        status: 400,
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        message: "Course not found.",
        status: 404,
      });
    }

    if (course?.enrolledStudents.includes(userId)) {
      return res.status(400).json({
        message: "You are already enrolled in this course.",
        status: 400,
      });
    }

    if (course?.isPaid) {
      return res.status(400).json({
        success: false,
        message: "This course requires payment to enroll.",
      });
    }
    course.enrolledStudents.push(userId);
    await course.save();
    return res.status(200).json({
      message: "Successfully enrolled in the course!",
      status: 200,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something Went Wrong",
      status: 500,
    });
  }
};

const getallenrolledcourses = async (req, res) => {
  try {
    const { userId } = req.user;

    const enrolledCourses = await Course.find({ enrolledStudents: userId }).populate('sections');
    if (!enrolledCourses.length) {
      return res.status(404).json({
        message: "You are not enrolled in any courses.",
        status: 404,
      });
    }

    const courseswithprogress = []

    for(const course of enrolledCourses){
        console.log(course)
    }

    return res.status(200).json({
      message: "Enrolled courses retrieved successfully.",
      status: 200,
      data: enrolledCourses,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong while fetching enrolled courses.",
      status: 500,
      error: error.message,
    });
  }
};

module.exports = { enrollcourse, getallenrolledcourses };
