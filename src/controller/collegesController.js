const commonHelper = require("../helper/commonHelper");
const collegesdb = require("../model/collegesmodel");
const { State } = require("../model/state");
const universityModel = require("../model/University");
const { City } = require("../model/city");
const Banner = require("../model/banner");
const RecentSearch = require("../model/recentcollegesearch");
const Coursetype = require("../model/collegecourses");
const { savedCourses } = require("../model/savedcourse");
const { successHandler, errorHandler } = require("../utils/utils");
const Auth = require("../model/auth");
const branchdetails = require("../model/branchdetails");
const collegecourses = require("../model/collegecourses");
const { default: mongoose } = require("mongoose");
const placements = require("../model/placements");
const collegeevents = require("../model/collegeevents");
const FacultyModel = require("../model/FacultySchema");
const collegereviews = require("../model/collegereviews");
const notificationdetails = require("../model/notifications");


// const getallstates = async (req, res) => {
//   const {
//     statescodes,
//     pagination = false,
//     pageNumber,
//     pageSize,
//     searchState,
//   } = req.body;
//   try {
//     const statesFilter = {};
//     const searchfilter = {};
//     if (statescodes?.length > 0) {
//       statesFilter._id = { $in: statescodes };
//     }
//     const options = {
//       page: pageNumber || 1,
//       pageSize: pageSize || 10,
//       populate: "cities",
//     };
//     if (searchState?.length > 0) {
//       searchfilter.name = { $regex: searchState, $options: "i" };
//     }
//     if (pagination) {
//       const statedata = await State.find(searchfilter);

//       const responsedata = statedata.map((ele) => ({
//         id: ele?._id,
//         name: ele?.name,
//         stateCode: ele?.stateCode,
//         latitude: ele?.latitude,
//         longitude: ele?.longitude,
//       }));

//       if (statedata.length > 0) {
//         return res.status(200).json({
//           data: responsedata,
//           totalcount: statedata?.length,
//         });
//       }
//     }

//     const statesData = await commonHelper.find(
//       State,
//       statesFilter,
//       options
//     );

//     const responsestates = statesData?.data?.map((ele) => ({
//       _id: ele?._id,
//       name: ele?.name,
//       stateCode: ele?.stateCode,
//       latitude: ele?.latitude,
//       longitude: ele?.longitude,
//     }));

//     if (statesData?.data?.length > 0) {
//       return res.status(200).json({
//         message: "All state Details Fetched Successfully",
//         ...statesData,
//         data: responsestates,
//       });
//     } else {
//       return res.status(400).json({
//         message: "No states Data",
//       });
//     }
//   } catch (error) {
//     return res.status(500).json({
//       message: "Something Went Wrong",
//       error: error.message,
//     });
//   }
// };

const getallstates = async (req, res) => {
  const {
    statescodes,
    pagination,
    pageNumber,
    pageSize,
    searchState,
  } = req.query;

  const statesFilter = {};
  const searchfilter = {};

  if (statescodes?.length > 0) {
    statesFilter._id = { $in: statescodes };
  }

  const options = {
    page: pageNumber || 1,
    pageSize: pageSize || 10,
    populate: "cities",
  };

  if (searchState?.length > 0) {
    searchfilter.name = { $regex: searchState, $options: "i" };
  }

  if (pagination === "true") {
    const statedata = await State.find(searchfilter);

    const responsedata = statedata.map((ele) => ({
      id: ele?._id,
      name: ele?.name,
      stateCode: ele?.stateCode,
      latitude: ele?.latitude,
      longitude: ele?.longitude,
    }));

    if (statedata.length > 0) {
      return res.status(200).json({
        data: responsedata,
        totalcount: statedata?.length,
      });
    }
  }

  const statesData = await commonHelper.find(State, statesFilter, options);

  const responsestates = statesData?.data?.map((ele) => ({
    _id: ele?._id,
    name: ele?.name,
    stateCode: ele?.stateCode,
    latitude: ele?.latitude,
    longitude: ele?.longitude,
  }));

  if (statesData?.data?.length > 0) {
    return res.status(200).json({
      message: "All state Details Fetched Successfully",
      ...statesData,
      data: responsestates,
    });
  } else {
    return res.status(400).json({
      message: "No states Data",
    });
  }
};

const citydetailsbystate = async (req, res) => {
  const { statedata, citysearch } = req.query;

  // const stateIds = statedata
  //   ? statedata.split(",").map((id) => new mongoose.Types.ObjectId(String(id).trim()))
  //   : [];

   const stateIds = []

  if (stateIds.length > 0) {
    const pipeline = [
      {
        $match: {
          _id: { $in: stateIds },
        },
      },
      {
        $lookup: {
          from: "cities",
          localField: "cities",
          foreignField: "_id",
          as: "citiesData",
        },
      },
      { $unwind: "$citiesData" },
      {
        $project: {
          _id: "$citiesData._id",
          name: "$citiesData.name",
          latitude: "$citiesData.latitude",
          longitude: "$citiesData.longitude",
          stateId: "$_id",
          stateName: "$name",
        },
      },
      ...(citysearch?.trim()
        ? [{ $match: { name: { $regex: citysearch, $options: "i" } } }]
        : []),
    ];

    const citiesdata = await State.aggregate(pipeline);

    return successHandler(res, citiesdata, "Fetched Cities Data Successfully", 200, {
      totalItems: citiesdata.length,
    });
  }

  const cities = await City.find({ istopcity: true });
  return successHandler(res, cities, "Fetched Top Cities Successfully");
};

const getallcollegedata = async (req, res, next) => {
  const { userId } = req.user;
  const {
    collegeid,
    pageNumber = 1,
    pageSize = 10,
    sortby,
    filterbystate,
    filterbycity,
    filterbycourse,
    searchQuery,
  } = req.body;

  try {
    if (collegeid) {
      const singleCollegeData = await universityModel
        .findById({ _id: collegeid })
        .populate([
          "State",
          "reviews",
          "District",
          "accreditation",
          "gallery",
          "faculty",
          {
            path: "courses",
            populate: [
              {
                path: "branches.branchName",
                model: "Branchnames",
              },
              {
                path: "coursename",
                model: "Coursetype",
                select: "courseType",
              },
            ],
          },
        ]);

      const responsedata = {
        ...singleCollegeData.toObject(),
        State: singleCollegeData?.State?.name,
        rating: singleCollegeData?.rating?.toFixed(1),
      };

      responsedata.courses = responsedata.courses.map((course) => {
        course.branches = course.branches.map((branch) => {
          branch.feeDetails = course.feeDetails.general;
          branch.duration = course.duration;
          return branch;
        });
        return course;
      });

      if (singleCollegeData) {
        return res.status(200).json({
          message: "fetche college Data",
          data: responsedata,
        });
      } else {
        return res.status(400).json({
          message: "No College Data",
        });
      }
    } else {
      let sortOption = {};
      let filterOptions = {};

      if (searchQuery) {
        filterOptions.Name = { $regex: searchQuery, $options: "i" };
      }

      if (sortby === "price low to high") {
        sortOption["fees"] = 1;
      }
      if (sortby === "price high to low") {
        sortOption["fees"] = -1;
      }
      if (sortby === "rating") {
        sortOption["rating"] = -1;
      }
      if (filterbycity?.length > 0) {
        filterOptions.District = { $in: filterbycity };
      }
      if (filterbystate?.length > 0) {
        filterOptions.State = { $in: filterbystate };
      }

      let collegedata = await universityModel
        .find(filterOptions)
        .skip((pageNumber - 1) * pageSize)
        .limit(pageSize)
        .sort(sortOption)
        .populate([
          "State",
          "District",
          "reviews",
          "accreditation",
          {
            path: "courses",
            populate: {
              path: "coursename",
              model: "Coursetype",
            },
          },
        ]);

      if (filterbycourse?.length > 0) {
        collegedata = collegedata?.filter((each) =>
          each.courses?.some((ele) =>
            filterbycourse.includes(ele.coursename?.courseType)
          )
        );
      }

      const savedcourse = await savedCourses.find({ userId: userId });

      collegedata = collegedata.map((eachCollege) => {
        const saved = savedcourse.some(
          (ele) => ele?.courseId.toString() === eachCollege._id.toString()
        );
        return {
          ...eachCollege.toObject(),
          isSaved: saved,
          savedcourses: saved
            ? savedcourse.find(
                (ele) => ele?.courseId.toString() === eachCollege._id.toString()
              )
            : {},
        };
      });

      const bannerImages = await Banner.find({
        bannertype: "admission",
        active: true,
      });

      const totalcount = await universityModel.countDocuments();

      if (collegedata?.length <= 0) {
        successHandler(res, [], "There No Documents");
        // return res.status(200).json({
        //   message: "There No Documents",
        //   totalcount: collegedata.length,
        // });
      }

      const responsesdata = collegedata?.map((ele) => ({
        _id: ele?._id,
        Name: ele?.Name,
        State: ele?.State?.name,
        District: ele?.District,
        Location: ele?.Location,
        rating: ele?.rating.toFixed(1),
        logo: ele.logo,
        accreditation: ele?.accreditation,
        fee: ele?.fees,
        isSaved: ele?.isSaved,
        savedcourses: ele?.savedcourses,
      }));
      const response = {
        collegesData: responsesdata,
        bannersData: bannerImages,
      };

      if (userId && searchQuery) {
        await addRecentSearch(userId, collegedata[0]?._id);
      }

      const pagination = {
        totalItems: totalcount,
      };

      successHandler(
        res,
        response,
        "fetched all colleges Data",
        200,
        pagination
      );
    }
  } catch (error) {
    next(error);
  }
};

const getallcollegedata1 = async (req, res, next) => {
  try {
    const { userId } = req.user || {};
    const {
      collegeid,
      pageNumber = 1,
      pageSize = 10,
      sortby,
      filterbystate,
      filterbycity,
      filterbycourses,
      searchQuery,
    } = req.body;

    const skip = (pageNumber - 1) * pageSize;

    // Build match stage for filtering (applied after lookups)
    const matchStage = {};

    if (collegeid) {
      matchStage["collegeDetails._id"] = new mongoose.Types.ObjectId(collegeid);
    }

    if (searchQuery && searchQuery.trim() !== "") {
      matchStage["collegeDetails.Name"] = {
        $regex: searchQuery.trim(),
        $options: "i",
      };
    }

    if (filterbystate) {
      let stateIds = Array.isArray(filterbystate) ? filterbystate : [filterbystate];
      const stateObjectIds = stateIds
        .filter(id => id && mongoose.Types.ObjectId.isValid(id))
        .map(id => new mongoose.Types.ObjectId(id));
      if (stateObjectIds.length > 0) {
        matchStage["collegeDetails.State"] = { $in: stateObjectIds };
      }
    }

    if (filterbycity) {
      let cityIds = Array.isArray(filterbycity) ? filterbycity : [filterbycity];
      const cityObjectIds = cityIds
        .filter(id => id && mongoose.Types.ObjectId.isValid(id))
        .map(id => new mongoose.Types.ObjectId(id));
      if (cityObjectIds.length > 0) {
        matchStage["collegeDetails.District"] = { $in: cityObjectIds };
      }
    }

    if (filterbycourses) {
      let courseIds = Array.isArray(filterbycourses) ? filterbycourses : [filterbycourses];
      const courseObjectIds = courseIds
        .filter(id => id && mongoose.Types.ObjectId.isValid(id))
        .map(id => new mongoose.Types.ObjectId(id));
      if (courseObjectIds.length > 0) {
        matchStage["collegeDetails.courses"] = { $in: courseObjectIds };
        // Note: assumes `courses` field exists in universities schema (you didn't show it)
      }
    }

    // Sorting logic
    let sortStage = {};
    if (sortby === "name_asc")       sortStage = { "collegeDetails.Name": 1 };
    else if (sortby === "name_desc") sortStage = { "collegeDetails.Name": -1 };
    else if (sortby === "year_asc")  sortStage = { "collegeDetails.YearOfEstablishment": 1 };
    else if (sortby === "year_desc") sortStage = { "collegeDetails.YearOfEstablishment": -1 };
    else if (sortby === "rating_asc") sortStage = { avgRating: 1 };
    else if (sortby === "rating_desc") sortStage = { avgRating: -1 };
    else if (sortby === "price low to high") sortStage = { avgFee: 1 };
    else if (sortby === "fee_desc")  sortStage = { avgFee: -1 };
    else sortStage = { createdAt: 1 }; // default

    const pipeline = [
      {
        $match: {
          role: "college_admin",
          status: "approved",
        },
      },
      {
        $lookup: {
          from: "universities",
          localField: "collegeName",
          foreignField: "_id",
          as: "collegeDetails",
        },
      },
      { $unwind: { path: "$collegeDetails", preserveNullAndEmptyArrays: false } }, // important: skip if no college

      // ────────────────────────────────────────────────
      // KEY CHANGE: Group to ensure unique colleges
      {
        $group: {
          _id: "$collegeDetails._id",
          collegeDetails: { $first: "$collegeDetails" },
          logo: { $first: "$logo" },           // take from any admin (or use $max/$min if preferred)
          createdAt: { $min: "$createdAt" },   // earliest admin creation time as proxy
          // You can add more fields from auth if needed, e.g.:
          // adminEmail: { $first: "$email" },
        },
      },
      // ────────────────────────────────────────────────

      {
        $lookup: {
          from: "states",
          localField: "collegeDetails.State",
          foreignField: "_id",
          as: "stateDetails",
        },
      },
      {
        $lookup: {
          from: "cities",
          localField: "collegeDetails.District",
          foreignField: "_id",
          as: "districtDetails",
        },
      },
      {
        $lookup: {
          from: "reviews",
          localField: "collegeDetails._id",
          foreignField: "collegeId",
          as: "reviewDetails",
        },
      },
      {
        $lookup: {
          from: "accreditations",
          localField: "collegeDetails.Accreditation",
          foreignField: "_id",
          as: "accreditationDetails",
        },
      },
      { $unwind: { path: "$stateDetails", preserveNullAndEmptyArrays: true } },
      { $unwind: { path: "$districtDetails", preserveNullAndEmptyArrays: true } },

      { $match: matchStage },

      {
        $addFields: {
          reviewCount: { $size: "$reviewDetails" },
          avgRating: {
            $cond: {
              if: { $eq: [{ $size: "$reviewDetails" }, 0] },
              then: 0,
              else: { $avg: "$reviewDetails.rating" },
            },
          },
          accreditation: {
            $cond: {
              if: { $eq: [{ $size: "$accreditationDetails" }, 0] },
              then: { accreditationBody: "" },
              else: { $arrayElemAt: ["$accreditationDetails", 0] },
            },
          },
          // If you want avgFee – assuming it's derived or exists
          avgFee: { $ifNull: ["$collegeDetails.minFee", 0] }, // adjust logic as needed
        },
      },

      {
        $project: {
          logo: 1,
          collegeId: "$collegeDetails._id",
          Name: "$collegeDetails.Name",
          State: "$stateDetails.name",
          District: "$districtDetails.name",
          Website: "$collegeDetails.Website",
          YearOfEstablishment: "$collegeDetails.YearOfEstablishment",
          avgRating: { $round: ["$avgRating", 1] },
          avgFee: 1,
          accreditation: {
            accreditationBody: { $ifNull: ["$accreditation.accreditationBody", ""] },
          },
        },
      },

      { $sort: sortStage },
      { $skip: skip },
      { $limit: parseInt(pageSize) },
    ];

    const allColleges = await Auth.aggregate(pipeline);

    // ── Total count pipeline (same grouping logic) ─────────────────────────────
    const countPipeline = [
      { $match: { role: "college_admin", status: "approved" } },
      {
        $lookup: {
          from: "universities",
          localField: "collegeName",
          foreignField: "_id",
          as: "collegeDetails",
        },
      },
      { $unwind: "$collegeDetails" },
      {
        $group: {
          _id: "$collegeDetails._id",
        },
      },
      { $match: matchStage },
      { $count: "total" },
    ];

    const countResult = await Auth.aggregate(countPipeline);
    const totalCount = countResult.length > 0 ? countResult[0].total : 0;

    // ── Saved colleges logic ────────────────────────────────────────────────
    const savedCollegesList = await savedCourses
      .find({
        userId: userId,
        saveCategory: "colleges",
      })
      .lean();

    const collegedata = allColleges.map((eachCollege) => {
      const saved = savedCollegesList.some(
        (ele) =>
          ele?.collegeId &&
          eachCollege?.collegeId &&
          ele.collegeId.toString() === eachCollege.collegeId.toString()
      );

      return {
        ...eachCollege,
        isSaved: saved,
        savedcourseId: saved
          ? savedCollegesList.find(
              (ele) =>
                ele?.collegeId &&
                eachCollege?.collegeId &&
                ele.collegeId.toString() === eachCollege.collegeId.toString()
            )?._id
          : "",
      };
    });

    // ── Banners ─────────────────────────────────────────────────────────────
    const bannerImages = await Banner.find({
      bannertype: "admission",
      active: true,
    });

    const bannersData = bannerImages.map(({ logo, bannertype }) => ({
      logo,
      bannertype,
    }));

    // ── Response ────────────────────────────────────────────────────────────
    const response = {
      collegesData: collegedata,
      bannersData,
    };

    const pagination = {
      currentPage: parseInt(pageNumber),
      pageSize: parseInt(pageSize),
      totalItems: totalCount,
      totalPages: Math.ceil(totalCount / pageSize) || 0,
    };

    return successHandler(
      res,
      response,
      collegedata.length
        ? "All College Details Fetched Successfully"
        : "No colleges found matching your criteria",
      200,
      "Success",
      pagination
    );
  } catch (error) {
    next(error);
  }
};

const getcollegeDetails = async (req, res, next) => {
  try {
    const { collegeid } = req.body;
    
    if (!collegeid) {
      return errorHandler(res, "collegeid is required");
    }

    let collegeObjectId;
    try {
      collegeObjectId = new mongoose.Types.ObjectId(collegeid);
    } catch (error) {
      return errorHandler(res, "Invalid college ID format");
    }

    const collegeDataQuery = universityModel.aggregate([
      { $match: { _id: collegeObjectId } },
      {
        $lookup: {
          from: "states",
          localField: "State",
          foreignField: "_id",
          as: "State"
        }
      },
      { $unwind: { path: "$State", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "cities",
          localField: "District",
          foreignField: "_id",
          as: "District"
        }
      },
      { $unwind: { path: "$District", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "accreditations",
          localField: "Accreditation",
          foreignField: "_id",
          as: "Accreditation"
        }
      },
      {
        $project: {
          Name: 1,
          State: "$State.name",
          District: "$District.name",
          Location: 1,
          CollegeType: 1,
          description: 1,
          AisheCode: 1,
          Website: 1,
          YearOfEstablishment: 1,
          UniversityName: 1,
          UniversityType: 1,
          boardOrUniversity: 1,
          brochure: 1,
          accredation: {
            accreditationBody: {
              $ifNull: [{ $arrayElemAt: ["$Accreditation.accreditationBody", 0] }, ""]
            }
          },
          logo: 1,
          Project: 1
        }
      }
    ]);

    // Run course and branch details query
    const coursesQuery = branchdetails.aggregate([
      { $match: { collegeUserId: collegeObjectId } },
      {
        $lookup: {
          from: "branchnames",
          localField: "branchName",
          foreignField: "_id",
          as: "BranchDetails"
        }
      },
      {
        $group: {
          _id: "$coursename",
          branches: {
            $push: {
              branchId: "$_id",
              branchName: { $arrayElemAt: ["$BranchDetails.branchName", 0] },
              availableSeats: "$availableSeats",
              feeDetails: "$feeDetails",
              duration: "$duration",
              totalfee: "$totalfee",
              cutoffmarks: "$cutoffmarks",
              applicationDetails: "$applicationDetails"
            }
          },
          firstBranch: { $first: "$$ROOT" },
          totalBranches: { $sum: 1 },
          avgFees: {
             $avg: "$totalfee" 
            }
        }
      },
      {
        $lookup: {
          from: "coursetypes",
          localField: "_id",
          foreignField: "_id",
          as: "courseDetails"
        }
      },
      {
        $project: {
          _id: 0,
          courseName: { $arrayElemAt: ["$courseDetails.courseType", 0] },
          courseId: { $arrayElemAt: ["$courseDetails._id", 0] },
          totalBranches: 1,
          // avgFees: 1,
          avgFees: { $round: ["$avgFees", 2] },
          branches: 1,
          eligibilityCriteria: "$firstBranch.eligibilityCriteria",
          duration: "$firstBranch.duration"
        }
      }
    ]);

    // Run placement statistics query
    const placementStatsQuery = placements.aggregate([
      { $match: { collegeId: collegeObjectId } },
      {
        $group: {
          _id: null,
          highestPackage: { $max: "$package" },
          lowestPackage: { $min: "$package" },
          averagePackage: { $avg: "$package" },
          totalPlacements: { $sum: 1 },
          totalStudents: { $sum: 1 },
          studentDetails: {
            $push: {
              studentName: "$studentName",
              studentRollNumber: "$studentRollNumber",
              branchName: "$branchName",
              package: "$package",
              companyName: "$companyName",
              jobTitle: "$jobTitle",
              yearOfPassout: "$yearOfPassout",
              cgpa: "$cgpa",
              studentphoto: "$studentphoto",
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          highestPackage: 1,
          lowestPackage: 1,
          averagePackage: { $round: ["$averagePackage", 2] },
          totalPlacements: 1,
          totalStudents: 1,
          studentDetails: 1,
        },
      },
    ]);


    // Run events query
    const eventsQuery = collegeevents.find({ collegeId: collegeObjectId });

    // Run faculty query
    const facultiesQuery = FacultyModel.find({ collegeId: collegeObjectId });

    // Run reviews queries
    const reviewsStatsQuery = collegereviews.aggregate([
      { $match: { collegeId: collegeObjectId } },
      {
        $group: {
          _id: "$collegeId",
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 }
        }
      }
    ]);

    const reviewsQuery = collegereviews
      .find({ collegeId: collegeObjectId })
      .populate("userId", "userName")
      .lean();

    // Execute all queries in parallel for performance
    const [
      collegeData,
      courses,
      placementStats,
      events,
      faculties,
      reviewsStats,
      reviews
    ] = await Promise.all([
      collegeDataQuery,
      coursesQuery,
      placementStatsQuery,
      eventsQuery,
      facultiesQuery,
      reviewsStatsQuery,
      reviewsQuery
    ]);

    console.log(placementStats,"placementstats")

    // Check if college exists
    if (!collegeData || collegeData.length === 0) {
      return errorHandler(res, "College not found");
    }

    // Process reviews data
    const formattedReviews = reviews.map(review => {
      const { userId, ...restReview } = review;
      return {
        userName: userId?.userName || "Anonymous",
        userId: userId?._id,
        ...restReview
      };
    });

    // Get average rating
    const avgRating = reviewsStats.length > 0 ? reviewsStats[0].averageRating : 0;

    // Check for branch notifications 
    // This could be further optimized by including in the aggregation pipeline
    // instead of fetching all notifications
    const notificationMap = {};
    const notifications = await notificationdetails.find({ 
      branchId: { 
        $in: courses.flatMap(course => 
          course.branches.map(branch => branch.branchId)
        ) 
      }
    });
    
    notifications.forEach(notification => {
      notificationMap[notification.branchId.toString()] = true;
    });

    // Add notification flags to courses data
    const coursesWithNotifications = courses.map(course => {
      const branchesWithNotifications = course.branches.map(branch => ({
        ...branch,
        notified: !!notificationMap[branch.branchId.toString()]
      }));
      
      return {
        ...course,
        branches: branchesWithNotifications
      };
    });

    // Return the combined data
    return res.status(200).json({
      message: "College data fetched successfully",
      data: {
        ...collegeData[0],
        avgRating,
        courses: coursesWithNotifications,
        placements: placementStats.length > 0 ? placementStats[0] : null,
        gallery: events,
        faculty: faculties,
        reviews: formattedReviews
      },
      statusCode : 200,
      status : "Success"
    });
  } catch (error) {
    console.error("Error fetching college details:", error);
    next(error);
  }
};

const addRecentSearch = async (userId, searchQuery) => {
  try {
    let recentSearch = await RecentSearch.findOne({ user: userId });

    if (!recentSearch) {
      recentSearch = new RecentSearch({
        user: userId,
        colleges: [searchQuery],
      });
    } else {
      if (!recentSearch.colleges.includes(searchQuery)) {
        recentSearch.colleges.unshift(searchQuery);
      }

      if (recentSearch.colleges.length > 10) {
        recentSearch.colleges.pop();
      }
    }
    await recentSearch.save();
  } catch (err) {
    console.error("Error updating recent search:", err);
  }
};

const recentsearchesdata = async (req, res, next) => {
  try {
    const { userId } = req.user;
    const query = {
      user: userId,
    };

    const options = {
      populate: [""],
    };

    const recentsearchdata = await commonHelper.find(RecentSearch);
    const responses =  Array.isArray(recentsearchdata) ? recentsearchdata?.map((ele) => ({
      colleges: ele?.colleges?.map((ele) => ele?.Name),
    })) : [];

    return res.status(200).json({
      message: "Recent Searches Data Fetched Successfully",
      data: responses,
      status: 200,
    });
  } catch (error) {
    next(error);
    // return res.status(500).json({
    //   status: 500,
    //   error: error.messaage,
    //   message: "Something Went Wrong",
    // });
  }
};

const getallColleges = async (req, res, next) => {
  const { searchQuery, page = 1, limit = 10 } = req.body;
  
  // Convert to numbers and validate
  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.max(1, Math.min(100, parseInt(limit))); // Max 100 items per page
  const skip = (pageNum - 1) * limitNum;

  const query = {};
  if (searchQuery) {
    query.Name = { $regex: searchQuery, $options: "i" };
  }

  // Execute query with pagination
  const [collegesData, totalCount] = await Promise.all([
    universityModel
      .find(query)
      .select("Name logo")
      .skip(skip)
      .limit(limitNum)
      .lean(), // Use lean() for better performance
    universityModel.countDocuments(query)
  ]);

  // Calculate pagination metadata
  const totalPages = Math.ceil(totalCount / limitNum);
  const hasNextPage = pageNum < totalPages;
  const hasPrevPage = pageNum > 1;

  const response = {
    colleges: collegesData,
    pagination: {
      currentPage: pageNum,
      totalPages,
      totalCount,
      limit: limitNum,
      hasNextPage,
      hasPrevPage
    }
  };

  successHandler(res, response, "All Colleges Fetched Successfully");
};

module.exports = {
  getallColleges,
  citydetailsbystate,
  getallstates,
  getallcollegedata,
  recentsearchesdata,
  getallcollegedata1,
  getcollegeDetails,
};
