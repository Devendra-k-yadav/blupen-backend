const Course = require("../model/branchdetails");
const College = require("../model/University");
const courseType = require("../model/collegecourses");
const EntranceExam = require("../model/entranceexam");
const commonHelper = require("../helper/commonHelper");
const { default: mongoose } = require("mongoose");
const { successHandler, errorHandler } = require("../utils/utils");

const collegecourses = async (req, res) => {
  try {
    // const options = {
    //   page: pageNumber || 1,
    //   pageSize: pageSize || 10,
    // };
    const allCoursetyps = await commonHelper.find(courseType, {}, {});

    return res.status(200).json({
      message: "all courses",
      data: allCoursetyps.data,
    });
  } catch (error) {
    return res.status(500).json({
      error: error.message,
      message: "Some thing Went Wrong",
      status: 500,
    });
  }
};

const entranceExam1 = async (req, res, next) => {
  try {
    const { courseid } = req.body;

    if (!courseid) {
      errorHandler(res,"courseid must be Required")
    }

    const query = {
      courses: { $in: courseid },
    };

    const entranceExams = await commonHelper.find(EntranceExam, query, {});

    successHandler(res, entranceExams?.data, "Items fetched successfully", 200);
  } catch (error) {
    next(error);
  }
};

const statesData = async (req, res, next) => {
  try {
    const { examId } = req.body;

    const query = {
      "entranceExams.exam": examId,
    };
    const options = {
      populate: ["State"],
    };

    const eligibleColleges = await commonHelper.find(College, query, options);
    

    const statesSet = new Set();

    eligibleColleges?.data?.forEach((each) => {
      if (each?.State?.name) {
        statesSet.add(each.State.name);
      }
    });

    successHandler(res,Array.from(statesSet))


  } catch (error) {
    next(error);
  }
};

// const predictcollege = async(req,res) =>{
//   try{
//     const {examId} =req.body

//     const universitiesData = await College.find({"entranceExams.exam.examType": examId,})
//     return res.status(200).json({
//       message:"fetched all Data",
//       data:universitiesData
//     })
//   }
//   catch(error){
//     return res.status(500).json({
//       message:"Something Went Wrong",
//       status:500
//     })
//   }
// }

// const predictcollege = async (req, res) => {
//   try {
//     const { examId } = req.body;

//     // Find colleges that have the specified examId in their entranceExams
//     const universitiesData = await College.find({
//       "entranceExams.exam": examId
//     })

//     return res.status(200).json({
//       message: "Successfully fetched colleges data",
//       data: universitiesData
//     });
//   }
//   catch (error) {
//     console.error("Error in predictcollege:", error);
//     return res.status(500).json({
//       message: "Internal server error",
//       status: 500
//     });
//   }
// };

const predictcollege = async (req, res) => {
  try {
    const { examId, userCategory, userRank, state } = req.body;

    // Validate input
    if (!examId || !userCategory || !userRank) {
      return res.status(400).json({
        message: "Missing required fields: examId, userCategory, or userRank",
        status: 400,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(examId)) {
      return res.status(400).json({ message: "Invalid exam ID format" });
    }

    if (!["General", "OBC", "SC_ST", "EWS"].includes(userCategory)) {
      return res.status(400).json({ message: "Invalid category specified" });
    }

    const numericRank = Number(userRank);
    if (isNaN(numericRank)) {
      return res.status(400).json({ message: "Rank must be a number" });
    }

    // Find colleges matching criteria
    const eligibleColleges = await College.find({
      "entranceExams.exam": examId,
    }).populate(["State"]);
    // .populate([
    //   'State',
    //   'District',
    //   'courses',
    //   'accreditation',
    //   'faculty',
    //   {
    //     path: 'entranceExams.exam',
    //     model: 'EntranceExam'
    //   }
    // ]);

    const resdata = [];

    const dataVal = eligibleColleges?.map((ele) => {
      if (ele?.State?.name === state) {
        ele?.entranceExams?.map((each) =>
          each?.cutoffRanks?.filter((eachcutoff) => {
            if (eachcutoff?.category === userCategory) {
              if (eachcutoff?.rank >= userRank) {
                resdata.push(ele);
              }
            }
          })
        );
      }
    });

    // console.log(dataVal);

    return res.status(200).json({
      message: "Found eligible colleges",
      count: resdata.length,
      data: resdata,
    });
  } catch (error) {
    console.error("Error in predictcollege:", error);
    return res.status(500).json({
      message: "Internal server error",
      status: 500,
    });
  }
};

const predictColleges = async (req, res) => {
  // 1. Find courses matching the user's entrance exams
  const { userExam, userMarks, userCaste } = req.body;
  const courses = await Course.find({ entranceExam: userExam }).populate(
    "branches.branchName"
  );

  // 2. Determine eligible courses based on caste-adjusted cutoffs
  const eligibleCourseIds = [];
  for (const course of courses) {
    for (const branch of course.branches) {
      const effectiveCutoff = calculateEffectiveCutoff(
        branch.cutoffmarks,
        userCaste
      );
      if (userMarks >= effectiveCutoff) {
        eligibleCourseIds.push(course._id);
        break; // Course is eligible if any branch qualifies
      }
    }
  }

  // 3. Find colleges with eligible courses and populate details
  const colleges = await College.find({ courses: { $in: eligibleCourseIds } })
    .populate("courses")
    .populate("State District accreditation gallery faculty");

  // 4. Rank colleges based on score
  const rankedColleges = colleges
    .map((college) => {
      const fee = getCasteFee(college, userCaste);
      const placementScore =
        parseFloat(college.palcements?.averagepackage || 0) || 0;
      const score =
        (college.rating || 0) * 0.4 +
        (1 / Math.max(fee, 1)) * 0.3 +
        placementScore * 0.3;
      return { ...college.toObject(), score };
    })
    .sort((a, b) => b.score - a.score);

  return res.status(200).json({
    data: colleges,
  });
};

// Helper: Calculate caste-adjusted cutoff
const calculateEffectiveCutoff = (cutoff, caste) => {
  switch (caste.toLowerCase()) {
    case "obc":
      return cutoff * 0.9;
    case "sc_st":
      return cutoff * 0.8;
    default:
      return cutoff;
  }
};

// Helper: Compute caste-specific fee for a college
const getCasteFee = (college, caste) => {
  let minFee = Infinity;
  for (const course of college.courses) {
    const feeCategory = course.feeDetails[caste] || course.feeDetails.general;
    const total = feeCategory.reduce(
      (sum, { tuitionFee, hostelFee, miscellaneousFee }) =>
        sum + tuitionFee + hostelFee + miscellaneousFee,
      0
    );
    if (total < minFee) minFee = total;
  }
  return minFee === Infinity ? 0 : minFee;
};

module.exports = {
  predictColleges,
  collegecourses,
  entranceExam1,
  predictcollege,
  statesData,
};
