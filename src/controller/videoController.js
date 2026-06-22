const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const { Course, Section, Video, Category } = require("../model/videocourse");
const commonHelper = require("../helper/commonHelper");
const Auth = require("../model/auth");
const { savedCourses } = require("../model/savedcourse");
const universityModel = require("../model/University");
const { errorHandler, successHandler } = require("../utils/utils");

cloudinary.config({
  cloud_name: process.env.cloud_name,
  api_key: process.env.api_key,
  api_secret: process.env.api_secret,
});

// Setup multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const filefilter = (req, file, cb) => {
  const allowedTypes = [
    "video/mp4",
    "video/mov",
    "video/avi",
    "video/mkv",
    "image/png",
  ];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type. Only video files are allowed."), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: filefilter,
  limits: { fileSize: 100 * 1024 * 1024 },
});

const createcourse = [
  upload.fields([{ name: "thumbnail", maxCount: 1 }, { name: "videos" }]),
  async (req, res) => {
    const {
      title,
      description,
      price,
      instructor,
      category: categoryName,
      sections,
    } = req.body;

    try {
      // Validate category
      const category = await Category.findOne({ name: categoryName });
      if (!category) {
        return res.status(400).json({
          message: "Invalid category",
          status: 400,
        });
      }

      const sectiondata = JSON.parse(sections);
      // Validate sections
      for (const section of sectiondata) {
        if (!section?.videos) {
          return res.status(400).json({
            message: "Each section must contain between 1 and 6 videos",
            status: 400,
          });
        }
      }

      // Upload thumbnail
      const thumbnailFile = req.files["thumbnail"][0];
      const thumbnailResult = await cloudinary.uploader.upload(
        thumbnailFile.path,
        {
          folder: "videocourses/thumbnails",
          resource_type: "auto",
        }
      );

      // Create course document
      const course = new Course({
        title,
        description,
        price,
        instructor,
        category: category._id,
        thumbnail: thumbnailResult.secure_url,
        sections: [],
      });

      const parsedSections = JSON.parse(sections);
      let previewVideoId = null;

      // Process sections and videos
      for (const sectionData of parsedSections) {
        const section = new Section({
          title: sectionData.title,
          course: course._id,
          order: sectionData.order ?? 0,
          videos: [],
        });

        for (const videoData of sectionData.videos) {
          // Find corresponding uploaded file
          const videoFile = req.files["videos"].find(
            (file) => file.originalname === videoData.fileName
          );

          if (!videoFile) {
            return res.status(400).json({
              message: `Video file not found for ${videoData.title}`,
              status: 400,
            });
          }

          // Upload video to Cloudinary
          const videoResult = await cloudinary.uploader.upload(videoFile.path, {
            folder: "videocourses/videos",
            resource_type: "video",
          });

          // Create video document
          const video = new Video({
            title: videoData.title,
            description: videoData.description,
            duration: videoData.duration,
            fileUrl: videoResult.secure_url,
            isPreview: videoData.isPreview,
            course: course._id,
            section: section._id,
            order: videoData.order,
          });

          await video.save();

          // Set preview video
          if (video.isPreview) {
            if (previewVideoId) {
              return res.status(400).json({
                message: "Only one video can be marked as preview",
                status: 400,
              });
            }
            previewVideoId = video._id;
          }

          section.videos.push(video._id);
        }

        await section.save();
        course.sections.push(section._id);
      }

      // Validate preview video
      if (!previewVideoId) {
        return res.status(400).json({
          message: "At least one video must be marked as preview",
          status: 400,
        });
      }

      course.previewVideo = previewVideoId;
      await course.save();

      const populatedCourse = await Course.findById(course._id)
        .populate({
          path: "sections",
          populate: { path: "videos" },
        })
        .exec();

      let totalDuration = 0;
      populatedCourse.sections.forEach((section) => {
        section.videos.forEach((video) => {
          totalDuration += video.duration;
        });
      });

      populatedCourse.totalDuration = totalDuration;
      await populatedCourse.save();

      return res.status(201).json({
        success: true,
        message: "Course created successfully",
        data: populatedCourse,
      });
    } catch (error) {
      console.error("Error creating course:", error);
      res.status(500).json({
        success: false,
        message: "Failed to create course",
        error: error.message,
      });
    }
  },
];

const getinstituevideos = async (req, res) => {
  const { instructor } = req.body;
  try {
    const courses = await Course.find({ instructor: instructor }).populate({
      path: "sections",
      populate: {
        path: "videos",
        select: "title description duration fileUrl isPreview",
      },
    });

    const previewVideo = [];
    const videos = [];
    courses?.forEach((eachCourse) => {
      eachCourse?.sections?.forEach((eachSection) => {
        eachSection?.videos?.forEach((eachVideos) => {
          if (eachVideos?.isPreview) {
            previewVideo.push(eachVideos);
          } else {
            videos.push(eachVideos);
          }
        });
      });
    });

    return res.status(200).json({
      data: courses,
      message: "Data Fetched Successfully",
      status: 200,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something Went Wrong",
      status: 500,
      error: error.message,
    });
  }
};

const getallvideos = async (req, res) => {
  try {
    const { page, pagesize } = req.body;
    const { userId } = req.user;

    const query = {};

    const options = {
      page,
      pagesize,
      populate: [
        {
          path: "instructor",
          select: "userName",
        },
      ],
    };

    const result = await commonHelper.find(Course, query, options);

    const mentors = await Auth.find({ role: "institute" });


    const eachMentors = mentors?.map((eachmentor) => ({
      profileImage:
        eachmentor?.profileimage ?? eachmentor?.userName?.slice(0, 1),
      instituteName: eachmentor?.userName,
    }));
    const savedcourse = await savedCourses.find({ userId: userId });

    const coursesdata = result.data.map((eachCollege) => {
      const saved = savedcourse.some(
        (ele) => ele?.courseId?.toString() === eachCollege._id.toString()
      );
      return {
        ...eachCollege,
        isSaved: saved,
        savedcourses: saved
          ? savedcourse.find(
              (ele) => ele?.courseId?.toString() === eachCollege?._id?.toString()
            )
          : {},
      };
    });

    const resultdata = [];
    coursesdata.forEach((each) => {
      const data = {
        id: each._id,
        title: each.title,
        description: each.description,
        price: Math.round(each.price, 2),
        instituteName: each?.instructor?.userName,
        thumbnail: each?.thumbnail,
        averageRating: each?.averageRating,
        discoutn: each?.discount,
        isSaved: each?.isSaved,
        savedcourses: each?.savedcourses,
      };
      resultdata.push(data);
    });
    
    const pagination = {
      currentPage : result.currentPage,
      pageSize : result.pageSize ?? pagesize,
      totalItems : result.totalItems,
      totalPages : result.totalPages,
    }
    
    return res.status(200).json({
      data: resultdata,
      mentors: eachMentors,
      message: "Fetched Successfully",
      statusCode: 200,
      status: "Success",
      pagination: pagination,
    });

  } catch (error) {
    console.log(error);

    return errorHandler(res, error.message, 500);
    
  }
};

// const getvideobyid = async (req, res) => {
//   try {
//     const { courseid } = req.body;
//     const { userId } = req.user || {};
//     const courseDetails = await Course.find({ _id: courseid })
//       .lean()
//       .populate("instructor");
//     // .populate({
//     //   path: "sections",
//     //   populate: {
//     //     path: "videos",
//     //   },
//     // })

//     const selectedCourseCategory = courseDetails[0].category;

//     // Fetch related courses by the same category
//     const relatedCourses = await Course.find({
//       category: selectedCourseCategory,
//       _id: { $ne: courseid },
//     })
//       .lean()
//       .populate("instructor");

//     const responserelatedcourse = relatedCourses?.map((ele) => ({
//       id: ele?._id,
//       title: ele?.title,
//       description: ele?.description,
//       price: ele?.price,
//       discount: ele?.discount,
//       instituteName: ele?.instructor?.userName,
//       thumbnail: ele?.thumbnail,
//     }));

//     if (!courseDetails) {
//       return res.status(404).json({
//         message: "Course not found",
//         status: 404,
//       });
//     }

//     const savedcourse = await savedCourses.find({
//       userId: userId,
//       courseId: courseid,
//     });

//     let savedcoursedata;
//     if (savedcourse?.length) {
//       savedcoursedata = {
//         savedcourse: savedcourse[0],
//         isSaved: true,
//       };
//     } else {
//       savedcoursedata = {
//         savedcourse: {},
//         isSaved: false,
//       };
//     }

//     const response = {
//       ...courseDetails[0],
//       instructor: courseDetails[0].instructor?.userName,
//       price: Number(courseDetails[0]?.price.toFixed(2)),
//       // relatedCourses: relatedCourses,
//       ...savedcoursedata,
//     };

//     return res.status(200).json({
//       data: response,
//       satus: 200,
//       message: "Fetched Successfully",
//     });
//   } catch (error) {
//     return res.status(500).json({
//       message: "Something Went Wrong",
//       status: 500,
//       error: error.message,
//     });
//   }
// };

const getvideobyid = async (req, res) => {
  try {
    const { courseid } = req.body;
    const { userId } = req.user || {};

    const courseDetails = await Course.findById(courseid)
      .lean()
      .populate("instructor", "userName");

    if (!courseDetails) {
      return errorHandler(res, "Course not found", 404);
    }

    const selectedCourseCategory = courseDetails.category;

    const relatedCourses = await Course.find({
      category: selectedCourseCategory,
      _id: { $ne: courseDetails._id },
    })
      .lean()
      .populate("instructor", "userName")
      .select("title description price discount thumbnail")
      .limit(6);

    const formattedRelatedCourses = relatedCourses.map((course) => ({
      id: course._id,
      title: course.title,
      description: course.description,
      price: course.price,
      discount: course.discount,
      instituteName: course.instructor?.userName || "Unknown",
      thumbnail: course.thumbnail,
    }));

    const savedCourseRecord = userId
      ? await savedCourses.findOne({ userId, courseId: courseid }).lean()
      : null;

    const isSaved = !!savedCourseRecord;

    const response = {
      id: courseDetails._id,
      title: courseDetails.title,
      description: courseDetails.description,
      price: Number(courseDetails?.price?.toFixed(2)) ?? 0.0,
      discount: courseDetails.discount,
      thumbnail: courseDetails.thumbnail,
      category: courseDetails.category,
      instructor: courseDetails.instructor?.userName || "Unknown Instructor",
      duration: courseDetails.duration,
      level: courseDetails.level,
      averageRating: courseDetails.averageRating,
      totalDuration: courseDetails.totalDuration,
      isPaid: courseDetails.isPaid,
      enrolledStudents: courseDetails.enrolledStudents,
      previewVideo: courseDetails.previewVideo,
      sections: courseDetails.sections,
      isSaved,
      savedCourse: savedCourseRecord || {},
      // relatedCourses: formattedRelatedCourses,
    };

    return res.status(200).json({
      data: response,
      status: 200,
      message: "Course fetched successfully",
    });
  } catch (error) {
    console.error("Error in getVideoById:", error);
    return res.status(500).json({
      message: "Internal server error",
      status: 500,
      error: error.message,
    });
  }
};


const createsavedcourse = async (req, res, next) => {
  try {
    // const { userId } = req.cookies;
    const { courseId, collegeId, saveCategory } = req.body;
    const { userId } = req.user;

    if (!saveCategory) {
      return res.status(400).json({
        message: "course id or category is required",
        status: 400,
      });
    }

    const existingSavedCourse = await savedCourses.findOne({
      userId: userId,
      saveCategory: saveCategory,
      ...(saveCategory === "colleges"
        ? { collegeId: collegeId }
        : { courseId: courseId }),
    });

    if (existingSavedCourse) {
      return errorHandler(res, "You have already saved this college");
    }

    let payload = {
      userId: userId,
      saveCategory: saveCategory,
    }
    if (saveCategory === "colleges") {
      payload.collegeId = collegeId;
    } else {
      payload.courseId = courseId;
    }
    
    const newSavedCourse = await savedCourses.create(payload);
    if(!newSavedCourse){
      return errorHandler(res, "Failed to save the course", 400);
    }
    
    // if (newSavedCourse?._id) {
    //   if (saveCategory === "colleges") {
    //     const update = await universityModel.findByIdAndUpdate(
    //       { _id: courseId },
    //       { new: true }
    //     );
    //   } else {
    //     const update = await Course.findByIdAndUpdate(
    //       { _id: courseId },
    //       { $set: { isSaved: true, savedcourses: newSavedCourse?._id } },
    //       { new: true }
    //     );
    //   }
    // }
    return successHandler(res, newSavedCourse, "Course saved successfully",201);
  } catch (error) {
    next(error);
  }
};

const savedCoursesList = async (req, res) => {
  try {
    const { userId } = req.user;
    const { page, pagesize, saveCategory } = req.body;

    if (!saveCategory) {
      return res.status(400).json({
        message: "category is required",
        status: 400,
      });
    }

    const query = {
      userId: userId,
      saveCategory: saveCategory,
    };
    const options = {
      page: page,
      pagesize: pagesize,
    };

    const savedData = await commonHelper.find(savedCourses, query, options);
    console.log(savedData, "saveddatassss");

    let savedDetails = [];

    if (saveCategory === "colleges") {
      const courseIds = savedData.data.map((course) => course.collegeId);

      savedDetails = await universityModel
        .find({
          _id: { $in: courseIds },
        })
        .populate(["State", "District", "Accreditation"])
        .lean();

      savedDetails = savedDetails?.map((ele) => ({
        _id: ele?._id,
        Name: ele?.Name,
        State: ele?.State?.name,
        District: ele?.District?.name,
        Location: ele?.Location,
        rating: ele?.rating ? ele?.rating?.toFixed(1) : "0.0",
        logo: ele.logo,
        accreditation: ele?.Accreditation,
        fee: ele?.fees,
        isSaved: ele?.isSaved,
        savedcourses: ele?.savedcourses,
      }));
    } else {
      const courseIds = savedData.data.map((course) => course.courseId);
      savedDetails = await Course.find({
        _id: { $in: courseIds },
      }).lean();
      savedDetails = savedDetails?.map((eachcourse) => ({
        _id: eachcourse._id,
        title: eachcourse?.title,
        description: eachcourse?.description,
        price: eachcourse?.price?.toFixed(2) ?? 0.0,
        discount: eachcourse?.discount,
        isPaid: eachcourse?.isPaid,
        instructor: eachcourse?.instructor,
        category: eachcourse?.category,
        thumbnail: eachcourse?.thumbnail,
        averageRating: eachcourse?.averageRating,
        totalDuration: eachcourse?.totalDuration,
      }));
    }

    if (savedData <= 0) {
      return res.status(200).json({
        message: "There is no Saved courses",
        status: 200,
      });
    }

    // const mergeddata = savedData.data?.map((eachsavedcourse) => {
    //   const matchKey = saveCategory === "colleges" ? "collegeId" : "courseId";

    //   const matchDetails = savedDetails.find((each) => {
    //     const savedCourseIdValue = eachsavedcourse[matchKey];
    //     return (
    //       savedCourseIdValue && String(savedCourseIdValue) === String(each._id)
    //     );
    //   });
    //   if (matchDetails) {
    //     return {
    //       ...eachsavedcourse,
    //       saveDetail: matchDetails,
    //     };
    //   }
    // });

    const mergeddata = (savedData.data || []).map((eachsavedcourse) => {
      const matchKey = saveCategory === "colleges" ? "collegeId" : "courseId";

      const targetId = eachsavedcourse[matchKey];

      const matchDetails = targetId
        ? savedDetails.find((detail) => String(detail._id) === String(targetId))
        : null;

      return {
        ...eachsavedcourse,
        saveDetail: matchDetails || null,
      };
    });

    // return res.status(200).json({
    //   message: "Fetched Data Successfully",
    //   data: mergeddata,
    //   status: 200,
    // });
    return successHandler(res, mergeddata, "Fetched Data Successfully",200);
  } catch (error) {
    return res.status(500).json({
      message: "Something Went Wrong",
      status: 500,
      error: error.message,
    });
  }
};

const removecourse = async (req, res) => {
  try {
    const { id, courseId, saveCategory } = req.body;

    if (!id) {
      return res.status(400).json({
        message: "courseId or saveCategory is required",
        status: 400,
      });
    }

    const removecourse = await savedCourses.deleteOne({
      _id: id,
    });
    // if (removecourse?.deletedCount > 0) {
    //   if (saveCategory === "colleges") {
    //     const update = await universityModel.findByIdAndUpdate(
    //       { _id: courseId },
    //       { $set: { isSaved: false }, $pull: { selectedcourses: id } }
    //     );
    //   } else {
    //     const update = await Course.findByIdAndUpdate(
    //       { _id: courseId },
    //       { $set: { isSaved: false }, $pull: { selectedcourses: id } }
    //     );
    //   }
    // }

    if (removecourse.deletedCount > 0) {
      return res.status(200).json({
        message: "Removed Sucessfully",
        status: 200,
      });
    } else {
      return res.status(400).json({
        message: "No courses Available",
        status: 400,
      });
    }
  } catch (error) {}
};

module.exports = {
  createcourse,
  getinstituevideos,
  getallvideos,
  getvideobyid,
  createsavedcourse,
  savedCoursesList,
  removecourse,
};
