const { default: mongoose } = require("mongoose");
const Auth = require("../../model/auth");
const branchdetails = require("../../model/branchdetails");
const Accreditation = require("../../model/accreditation");
const Faculty = require("../../model/FacultySchema");
const { Facility } = require("../../model/facility");
const Coursetype = require("../../model/collegecourses");
const Branchnames = require("../../model/branches");
const colleges = require("../../model/University");
const { successHandler, errorHandler } = require("../../utils/utils");
const { CollegeReview } = require("../../model/reviews");
const Application = require("../../model/applicationSchema");


const allColleges = async (req, res, next) => {
  const {
    page = 1,
    pagesize = 10,
    search = "",
    status, // "Active" | "Suspend"
    state, // state name
    collegeId, // universityId
  } = req.query;

  const registeredColleges = await Auth.find({
    status: "approved",
    role: "college_admin",
  })
    .populate({
      path: "collegeName",
      select: "Name State District Website CollegeType universityId",
      populate: [
        { path: "State", select: "name" },
        { path: "District", select: "name" },
      ],
    })
    .select("collegeName isActive")
    .lean();

  let responsedata = registeredColleges.map((eachCollege) => ({
    _id: eachCollege?.collegeName?._id,
    Name: eachCollege?.collegeName?.Name,
    State: eachCollege?.collegeName?.State?.name,
    District: eachCollege?.collegeName?.District?.name,
    Website: eachCollege?.collegeName?.Website,
    CollegeType: eachCollege?.collegeName?.CollegeType,
    CollegeId: eachCollege?.collegeName?.universityId,
    status: eachCollege?.isActive ? "Active" : "Suspend",
  }));

  // Filter by search (name)
  if (search?.trim()) {
    const searchRegex = new RegExp(search.trim(), "i");
    responsedata = responsedata.filter((college) =>
      searchRegex.test(college.Name),
    );
  }

  // Filter by collegeId
  if (collegeId?.trim()) {
    const collegeIdRegex = new RegExp(collegeId.trim(), "i");
    responsedata = responsedata.filter((college) =>
      collegeIdRegex.test(college.CollegeId),
    );
  }

  // Filter by status
  if (status?.trim()) {
    responsedata = responsedata.filter(
      (college) => college.status.toLowerCase() === status.trim().toLowerCase(),
    );
  }

  // Filter by state
  if (state?.trim()) {
    const stateRegex = new RegExp(state.trim(), "i");
    responsedata = responsedata.filter((college) =>
      stateRegex.test(college.State),
    );
  }

  // Pagination
  const totalItems = responsedata.length;
  const paginatedData = responsedata.slice(
    (page - 1) * pagesize,
    page * pagesize,
  );

  const pagination = {
    currentPage: +page,
    pageSize: +pagesize,
    totalItems,
    totalPages: Math.ceil(totalItems / pagesize),
  };

  successHandler(
    res,
    paginatedData,
    "Data Fetched Successfully",
    200,
    "Success",
    pagination,
  );
};

const collegeDetails = async (req, res, next) => {
  const { collegeId } = req.query;

  const collegeData = await colleges
    .findById(collegeId)
    .populate("State", "name")
    .populate("District", "name")
    .select(
      "Name State District Website YearOfEstablishment Location CollegeType UniversityName accreditationCertificate logo",
    )
    .lean();

  if (!collegeData) return errorHandler(res, "College not found", 404);

  const [
    authData,
    facultyData,
    reviewsData,
    facilitiesData,
    coursesData,
    branchesData,
    applicationCount,
    accreditationData,
  ] = await Promise.all([
    Auth.findOne({ collegeName: collegeId })
      .select("email mobileNumber userName")
      .lean(),

    Faculty.find({ collegeId })
      .select("first_name last_name email phone_number designation department")
      .lean(),

    CollegeReview.find({ collegeId, isApproved: true })
      .populate("userId", "userName")
      .select("userId rating categories review createdAt")
      .lean(),

    Facility.find({ collegeId, isActive: true })
      .select("name description icon images displayOrder")
      .sort({ displayOrder: 1 })
      .lean(),

    Coursetype.find({ collegeUserId: collegeId })
      .select("courseType courseLogo")
      .lean(),

    Branchnames.find({ collegeId })
      .populate("courseName", "courseType")
      .select("branchName courseName")
      .lean(),

    Application.countDocuments({ collegeId }),

    Accreditation.find({ collegeId })
      .select(
        "accreditationBody accreditationStatus accreditationDate certificateNumber validFrom validTill accreditationCertificate accreditationScore accreditationGrade accreditationReport remarks"
      )
      .lean(),
  ]);

  const collegeInfo = {
    collegeName: collegeData?.Name || "",
    State: collegeData?.State?.name || "",
    District: collegeData?.District?.name || "",
    Website: collegeData?.Website || "",
    YearOfEstablishment: collegeData?.YearOfEstablishment || "",
    Location: collegeData?.Location || "",
    CollegeType: collegeData?.CollegeType || "",
    UniversityName: collegeData?.UniversityName || "",
    logo: collegeData?.logo ?? "",
    // from auth
    email: authData?.email || "",
    mobileNumber: authData?.mobileNumber || "",
    userName: authData?.userName || "",
  };

  const formattedReviews = reviewsData.map((review) => ({
    userId: review?.userId?._id,
    userName: review?.userId?.userName,
    rating: review?.rating,
    review: review?.review,
    categories: {
      teachingQuality: review?.categories?.teachingQuality ?? null,
      infrastructure: review?.categories?.infrastructure ?? null,
      placements: review?.categories?.placements ?? null,
      campusLife: review?.categories?.campusLife ?? null,
      faculty: review?.categories?.faculty ?? null,
      valueForMoney: review?.categories?.valueForMoney ?? null,
      location: review?.categories?.location ?? null,
    },
    date: review?.createdAt,
  }));

  const formattedCourses = coursesData.map((course) => ({
    _id: course._id,
    courseType: course.courseType,
    courseLogo: course.courseLogo,
    branches: branchesData
      .filter(
        (branch) =>
          branch.courseName?._id?.toString() === course._id.toString()
      )
      .map((branch) => ({ _id: branch._id, branchName: branch.branchName })),
  }));

  const formattedAccreditation = accreditationData.map((accreditation) => ({
    accreditationBody: accreditation?.accreditationBody || "",
    accreditationStatus: accreditation?.accreditationStatus || "",
    accreditationDate: accreditation?.accreditationDate || null,
    certificateNumber: accreditation?.certificateNumber || "",
    validFrom: accreditation?.validFrom || null,
    validTill: accreditation?.validTill || null,
    accreditationCertificate: accreditation?.accreditationCertificate || "",
    accreditationScore: accreditation?.accreditationScore || null,
    accreditationGrade: accreditation?.accreditationGrade || "",
    accreditationReport: accreditation?.accreditationReport || "",
    remarks: accreditation?.remarks || "",
  }));

  const responseData = {
    collegeInfo,
    accreditation: formattedAccreditation,
    collegeFaculty: facultyData,
    reviews: formattedReviews,
    facilities: facilitiesData,
    courses: formattedCourses,
    applicationCount,
    transactions: [],
  };

  successHandler(res, responseData, "Data Fetched Successfully", 200);
};

const getPendingCollegeRegistrations = async (req, res, next) => {
  const { page = 1, pageSize = 10, search = "" } = req.query;
  const parsedPage = parseInt(page);
  const parsedPageSize = parseInt(pageSize);
  const skip = (parsedPage - 1) * parsedPageSize;

  const baseQuery = { status: "pending" };

  if (search?.trim()) {
    const matchingUniversities = await mongoose
      .model("universities")
      .find({
        $or: [
          { Name: { $regex: search, $options: "i" } },
          { universityId: { $regex: search, $options: "i" } },
        ],
      }, { _id: 1 })
      .lean();

    const universityIds = matchingUniversities.map((uni) => uni._id);

    baseQuery.$or = [
      { email: { $regex: search, $options: "i" } },
      { userName: { $regex: search, $options: "i" } },
      { collegeName: { $in: universityIds } },
    ];
  }

  const [totalCount, registeredColleges] = await Promise.all([
    Auth.countDocuments(baseQuery),
    Auth.find(baseQuery)
      .populate("collegeName", "Name universityId")
      .select("userName email role status mobileNumber")
      .skip(skip)
      .limit(parsedPageSize)
      .lean(),
  ]);

  const responseData = registeredColleges.map(({ _id, collegeName, ...rest }) => ({
    ...rest,
    collegeId: collegeName?._id || "",
    collegeName: collegeName?.Name || "",
    universityId: collegeName?.universityId || "",
  }));

  const pagination = {
    currentPage: parsedPage,
    pageSize: parsedPageSize,
    totalItems: totalCount,
    totalPages: Math.ceil(totalCount / parsedPageSize),
  };

  successHandler(res, responseData, "Data Fetched Successfully", 200, "Success", pagination);
};

const getRegisteredCollegeDetails = async (req, res, next) => {
  const { collegeId } = req.query;

  const [collegeDetails, authDetails] = await Promise.all([
    mongoose
      .model("universities")
      .findById(collegeId)
      .select(
        "universityId Name State District YearOfEstablishment Location CollegeType rating fees logo collegeRegistrationCertificate collegeRegistrationNumber socialMediaLinks principalName"
      )
      .lean(),
    Auth.findOne({ collegeName: collegeId })
      .select("mobileNumber email userName")
      .lean(),
  ]);

  if (!collegeDetails) {
    return errorHandler(res, "College not found", 404);
  }

  if (!authDetails) {
    return errorHandler(res, "Auth details not found", 404);
  }

  const { _id, Name, ...rest } = collegeDetails;

  const responseData = {
    collegeId: _id,
    collegeName: Name || "",
    ...rest,
    userName: authDetails?.userName || "",
    mobileNumber: authDetails?.mobileNumber || "",
    email: authDetails?.email || "",
  };

  successHandler(res, responseData);
};

const activeCollege = async (req, res, next) => {
  try {
    const { collegeId, action } = req.body;
    const isUserAvailable = await Auth.findById({ _id: collegeId });

    if (!isUserAvailable) {
      return errorHandler(res, "User is Not Available");
    }
    if (isUserAvailable.status === "pending") {
      return errorHandler(res, "The college has not been approved yet.");
    }
    if (action === "activate") {
      if (isUserAvailable.isActive) {
        return errorHandler(res, "College is already active");
      }
      isUserAvailable.isActive = true;
      await isUserAvailable.save();
      return successHandler(
        res,
        {},
        "College has been activated",
        200,
        "Success"
      );
    } else if (action === "deactivate") {
      if (!isUserAvailable.isActive) {
        return errorHandler(res, "College is already inactive");
      }
      isUserAvailable.isActive = false;
      await isUserAvailable.save();
      return successHandler(
        res,
        {},
        "College has been deActivated",
        200,
        "Success"
      );
    } else {
      return errorHandler(
        res,
        "Invalid action. Use 'activate' or 'deactivate'."
      );
    }
  } catch (error) {
    next(error);
  }
};

const collegeprogramsandcourses = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    // Convert page and limit to numbers
    const pageNumber = parseInt(page);
    const limitNumber = parseInt(limit);
    const skip = (pageNumber - 1) * limitNumber;

    // Build search query
    const searchQuery = search
      ? {
          $or: [
            { "courseData.courseType": { $regex: search, $options: "i" } },
            { "branchData.branchName": { $regex: search, $options: "i" } },
            { "collegeData.Name": { $regex: search, $options: "i" } },
          ],
        }
      : {};

    // Aggregation pipeline
    const aggregationPipeline = [
      {
        $lookup: {
          from: "coursetypes",
          localField: "courseId",
          foreignField: "_id",
          as: "courseData",
        },
      },
      // Lookup to get branch name data
      {
        $lookup: {
          from: "branchnames",
          localField: "branchId",
          foreignField: "_id",
          as: "branchData",
        },
      },
      // Lookup to get college data
      {
        $lookup: {
          from: "universities",
          localField: "collegeId",
          foreignField: "_id",
          as: "collegeData",
        },
      },
      { $unwind: "$courseData" },
      { $unwind: "$branchData" },
      { $unwind: "$collegeData" },
      // Match based on search if provided
      { $match: searchQuery },
      // Group by courseId to count applications
      {
        $group: {
          _id: "$courseId",
          courseType: { $first: "$courseData.courseType" },
          courseLogo: { $first: "$courseData.courseLogo" },
          collegeName: { $first: "$collegeData.Name" },
          collegeId: { $first: "$collegeId" },
          applicationCount: { $sum: 1 },
          //   pendingCount: {
          //     $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
          //   },
          //   acceptedCount: {
          //     $sum: { $cond: [{ $eq: ["$status", "accepted"] }, 1, 0] },
          //   },
          //   rejectedCount: {
          //     $sum: { $cond: [{ $eq: ["$status", "rejected"] }, 1, 0] },
          //   },
          branchCount: { $addToSet: "$branchId" },
        },
      },
      // Add branch count field
      {
        $addFields: {
          branchCount: { $size: "$branchCount" },
        },
      },
      // Sort by application count (descending)
      { $sort: { applicationCount: -1 } },
      // Count total documents for pagination
      {
        $facet: {
          metadata: [
            { $count: "total" },
            { $addFields: { page: pageNumber, limit: limitNumber } },
          ],
          data: [{ $skip: skip }, { $limit: limitNumber }],
        },
      },
    ];

    const result = await Application.aggregate(aggregationPipeline);

    // Format response
    const courseData = result[0].data;
    const metadata = result[0].metadata[0] || {
      total: 0,
      page: pageNumber,
      limit: limitNumber,
    };
    const pagination = {
      currentPage: metadata.page,
      pageSize: metadata.limit,
      totalItems: metadata.total,
      totalPages: Math.ceil(metadata.total / metadata.limit),
    };

    return successHandler(
      res,
      courseData,
      "Data Fetched Successfully",
      200,
      "Success",
      pagination
    );
  } catch (error) {
    next(error);
  }
};

const collegeprogramsdata = async (req, res, next) => {
  try {
    const { page = 1, pageSize = 10, search = "" } = req.body;
    const skip = (page - 1) * pageSize;

    // Create a search filter
    const searchFilter = search
      ? {
          $or: [
            { "courseData.courseType": { $regex: search, $options: "i" } },
            { "collegeData.Name": { $regex: search, $options: "i" } },
          ],
        }
      : {};

    // First pipeline to get data with search
    const pipeline = [
      {
        $lookup: {
          from: "coursetypes",
          localField: "coursename",
          foreignField: "_id",
          as: "courseData",
        },
      },
      {
        $lookup: {
          from: "universities",
          localField: "collegeUserId",
          foreignField: "_id",
          as: "collegeData",
        },
      },
      {
        $unwind: "$courseData",
      },
      {
        $unwind: "$collegeData",
      },
      // Apply search filter if search term is provided
      ...(search ? [{ $match: searchFilter }] : []),
      {
        $group: {
          _id: "$coursename",
          courseName: { $first: "$courseData.courseType" },
        //   courseLogo: { $first: "$courseData.courseLogo" },
          collegeName: { $first: "$collegeData.Name" },
          branchCount: { $sum: 1 },
        },
      },
    ];

    // Get total count for pagination
    const totalCountPipeline = [...pipeline, { $count: "total" }];
    const totalCountResult = await branchdetails.aggregate(totalCountPipeline);
    const totalCount =
      totalCountResult.length > 0 ? totalCountResult[0].total : 0;

    // Add pagination to the main pipeline
    const paginatedPipeline = [
      ...pipeline,
      { $skip: skip },
      { $limit: parseInt(pageSize) },
    ];

    const branchData = await branchdetails.aggregate(paginatedPipeline);

    const applicationCounts = await Application.aggregate([
      {
        $group: {
          _id: "$courseId",
          applicationCount: { $sum: 1 },
        },
      },
    ]);

    const mergedData = branchData.map((course) => {
      const matchingApp = applicationCounts.find(
        (app) => app._id.toString() === course._id.toString()
      );
      return {
        ...course,
        applicationCount: matchingApp ? matchingApp.applicationCount : 0,
      };
    });

    const pagination = {
      currentPage: parseInt(page),
      pageSize: parseInt(pageSize),
      totalItems: totalCount,
      totalPages: Math.ceil(totalCount / pageSize),
    };

    return successHandler(
      res,
      mergedData,
      "Data Fetched Successfully",
      200,
      "Success",
      pagination
    );
  } catch (error) {
    next(error);
  }
};

const collegeprograms = async (req, res, next) => {
  try {
    const { coursename } = req.body;

    if (!coursename) {
      return errorHandler(res, "coursename is required");
    }

    const query = {};
    if (coursename) {
      query.coursename = new mongoose.Types.ObjectId(coursename);
    }

    const collegePrograms = await branchdetails.aggregate([
      {
        $match: query,
      },
      {
        $lookup: {
          from: "coursetypes",
          localField: "coursename",
          foreignField: "_id",
          as: "courseDetails",
        },
      },
      {
        $unwind: "$courseDetails",
      },
      {
        $lookup: {
          from: "applications",
          let: { branchId: "$branchName" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$branchId", "$$branchId"],
                },
              },
            },
            {
              $count: "applicationsCount",
            },
          ],
          as: "applicationStats",
        },
      },
      {
        $lookup: {
          from: "branchnames",
          localField: "branchName",
          foreignField: "_id",
          as: "branchDetails",
        },
      },
      {
        $unwind: {
          path: "$branchDetails",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          applicationsCount: {
            $cond: [
              { $gt: [{ $size: "$applicationStats" }, 0] },
              { $arrayElemAt: ["$applicationStats.applicationsCount", 0] },
              0,
            ],
          },
          branchNameString: { $toString: "$branchDetails.branchName" },
        },
      },
      {
        $group: {
          _id: "$coursename",
          courseName: { $first: "$courseDetails.courseType" },
          branches: {
            $push: {
              branchName: "$branchNameString",
              eligibility: "$eligibility",
              applicationDetails: "$applicationDetails",
              availableSeats: "$availableSeats",
              cutoffmarks: "$cutoffmarks",
              duration: "$duration",
              totalfee: "$totalfee",
              feeDetails: "$feeDetails",
              entranceExam: "$entranceExam",
              eligibilityCriteria: "$eligibilityCriteria",
              applicationsCount: "$applicationsCount",
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          courseId: "$_id",
          courseName: 1,
          branches: 1,
        },
      },
    ]);

    return successHandler(res, collegePrograms);
  } catch (error) {
    next(error);
  }
};
  

module.exports = {
  allColleges,
  collegeDetails,
  getPendingCollegeRegistrations,
  getRegisteredCollegeDetails,
  collegeprogramsandcourses,
  activeCollege,
  collegeprograms,
  collegeprogramsdata,
};
