const express = require("express");
const mongoose = require("mongoose");
const StudentAdmission = require("../../model/profileinfo");
const Application = require("../../model/applicationSchema");
const EducationDetails = require("../../model/academicinformation");
const { errorHandler, successHandler } = require("../../utils/utils");

// const getallStudents = async (req, res, next) => {
//   try {
//     const { collegeId } = req.user;
//     const { page = 1, pageSize = 10 } = req.body;

//     console.log(collegeId,"fadde")

//     // const page = parseInt(page) || 1;
//     // const pageSize = parseInt(pageSize) || 10;
//     const skip = (page - 1) * pageSize;

//     // Search parameters
//     const searchQuery = req.query.search || "";

//     // Build search filter
//     let searchFilter = {};
//     if (searchQuery) {
//       searchFilter = {
//         $or: [
//           { fullName: { $regex: searchQuery, $options: "i" } },
//           { email: { $regex: searchQuery, $options: "i" } },
//           { mobileNumber: { $regex: searchQuery, $options: "i" } },
//         ],
//       };
//     }


//     const pipeline = [
//       {
//         $match: {
//           collegeId: new mongoose.Types.ObjectId(collegeId),
//           status: "accepted"
//         },
//       },

//       {
//         $lookup: {
//           from: "studentadmissions",
//           localField: "studentId",
//           foreignField: "userId",
//           as: "studentInfo",
//         },
//       },
//       {
//         $unwind: "$studentInfo",
//       },
//       {
//         $lookup: {
//           from: "coursetypes",
//           localField: "courseId",
//           foreignField: "_id",
//           as: "courseDetails",
//         },
//       },

//       {
//         $unwind: "$courseDetails",
//       },

//       ...(Object.keys(searchFilter).length > 0
//         ? [
//             {
//               $match: {
//                 $or: [
//                   {
//                     "studentInfo.fullName": {
//                       $regex: searchQuery,
//                       $options: "i",
//                     },
//                   },
//                   {
//                     "studentInfo.email": { $regex: searchQuery, $options: "i" },
//                   },
//                   {
//                     "studentInfo.mobileNumber": {
//                       $regex: searchQuery,
//                       $options: "i",
//                     },
//                   },
//                 ],
//               },
//             },
//           ]
//         : []),

//       {
//         $match: {
//           "studentInfo.isDelete": false,
//         },
//       },

//       {
//         $project: {
//           _id: "$studentInfo._id",
//           //   userId: "$studentInfo.userId",
//           fullName: "$studentInfo.fullName",
//           email: "$studentInfo.email",
//           mobileNumber: "$studentInfo.mobileNumber",
//           gender: "$studentInfo.gender",
//           city: "$studentInfo.city",
//           state: "$studentInfo.state",
//           dateOfBirth: "$studentInfo.dateOfBirth",
//           createdAt: "$studentInfo.createdAt",
//           applicationStatus: "$status",
//           courseId: "$courseDetails.courseType",
//           //   branchId: "$branchId",
//           branchName: "$branchName",
//         },
//       },

//       {
//         $sort: { createdAt: -1 },
//       },

//       {
//         $facet: {
//           metadata: [
//             { $count: "totalStudents" },
//             {
//               $addFields: {
//                 currentPage: page,
//                 totalPages: {
//                   $ceil: { $divide: ["$totalStudents", pageSize] },
//                 },
//                 limit: pageSize,
//                 hasNextPage: {
//                   $lt: [{ $multiply: [page, pageSize] }, "$totalStudents"],
//                 },
//                 hasPrevPage: { $gt: [page, 1] },
//               },
//             },
//           ],
//           students: [{ $skip: skip }, { $limit: pageSize }],
//         },
//       },
//     ];

//     // Execute aggregation
//     const result = await Application.aggregate(pipeline);

//     // Format the response
//     const response = {
//       success: true,
//       data: {
//         students: result[0].students || [],
//         pagination: result[0].metadata[0] || {
//           totalStudents: 0,
//           currentPage: page,
//           totalPages: 0,
//           limit: pageSize,
//           hasNextPage: false,
//           hasPrevPage: page > 1,
//         },
//       },
//     };

//     return res.status(200).json(response);
//   } catch (error) {
//     next(error);
//   }
// };

const getallStudents = async (req, res, next) => {
    try {
      const { collegeId } = req.user;
      const { page = 1, pageSize = 10 } = req.body;
  
      console.log(collegeId, "collegeId");
  
      // Convert to integers if they come as strings
      const pageNum = parseInt(page) || 1;
      const pageSizeNum = parseInt(pageSize) || 10;
      const skip = (pageNum - 1) * pageSizeNum;
  
      // Search parameters
      const searchQuery = req.query.search || "";
  
      // Add debug logging to help diagnose the issue
      console.log("Search query:", searchQuery);
      
      // First, count total documents to verify data exists
      const totalCount = await Application.countDocuments({
        collegeId: new mongoose.Types.ObjectId(collegeId),
        status: "accepted"
      });
      
      console.log("Total matching documents before pipeline:", totalCount);
  
      const pipeline = [
        {
          $match: {
            collegeId: new mongoose.Types.ObjectId(collegeId),
            status: "accepted"
          },
        },
  
        {
          $lookup: {
            from: "studentadmissions",
            localField: "studentId",
            foreignField: "userId",
            as: "studentInfo",
          },
        },
        // Check if studentInfo exists before unwinding
        {
          $match: {
            "studentInfo": { $ne: [] }
          }
        },
        {
          $unwind: {
            path: "$studentInfo",
            preserveNullAndEmptyArrays: false
          },
        },
        {
          $lookup: {
            from: "coursetypes",
            localField: "courseId",
            foreignField: "_id",
            as: "courseDetails",
          },
        },
        // Check if courseDetails exists before unwinding
        {
          $match: {
            "courseDetails": { $ne: [] }
          }
        },
        {
          $unwind: {
            path: "$courseDetails",
            preserveNullAndEmptyArrays: false
          },
        },
  
        // Apply search filter if searchQuery exists
        ...(searchQuery
          ? [
              {
                $match: {
                  $or: [
                    {
                      "studentInfo.fullName": {
                        $regex: searchQuery,
                        $options: "i",
                      },
                    },
                    {
                      "studentInfo.email": { $regex: searchQuery, $options: "i" },
                    },
                    {
                      "studentInfo.mobileNumber": {
                        $regex: searchQuery,
                        $options: "i",
                      },
                    },
                  ],
                },
              },
            ]
          : []),
  
        // {
        //   $match: {
        //     "studentInfo.isDelete": false,
        //   },
        // },
  
        {
          $project: {
            _id: "$studentInfo._id",
            fullName: "$studentInfo.fullName",
            email: "$studentInfo.email",
            mobileNumber: "$studentInfo.mobileNumber",
            gender: "$studentInfo.gender",
            city: "$studentInfo.city",
            state: "$studentInfo.state",
            dateOfBirth: "$studentInfo.dateOfBirth",
            createdAt: "$studentInfo.createdAt",
            applicationStatus: "$status",
            courseId: "$courseDetails.courseType",
            branchName: "$branchName",
            // Include raw IDs for debugging
            // debugStudentId: "$studentId",
            // debugCourseId: "$courseId",
          },
        },
  
        {
          $sort: { createdAt: -1 },
        },
  
      ];
  
      // Execute aggregation
      const result = await Application.aggregate(pipeline);
    
  
      // Format the response
      const response = {
        success: true,
        // data: {
          students: result || [],
        //   pagination: result || {
        //     totalStudents: 0,
        //     currentPage: pageNum,
        //     totalPages: 0,
        //     limit: pageSizeNum,
        //     hasNextPage: false,
        //     hasPrevPage: pageNum > 1,
        //   },
        // },
      };
  
      // If no students found, provide diagnostic info
    //   if (result[0].students.length === 0) {
    //     console.log("No students found in final result. Performing diagnostic query...");
        
    //     // Simpler query to diagnose where data is getting filtered out
    //     const diagnosticResult = await Application.aggregate([
    //       {
    //         $match: {
    //           collegeId: new mongoose.Types.ObjectId(collegeId),
    //           status: "accepted"
    //         }
    //       },
    //       {
    //         $lookup: {
    //           from: "studentadmissions",
    //           localField: "studentId",
    //           foreignField: "userId",
    //           as: "studentInfo"
    //         }
    //       },
    //       {
    //         $project: {
    //           _id: 1,
    //           status: 1,
    //           studentId: 1,
    //           courseId: 1,
    //           studentInfoCount: { $size: "$studentInfo" },
    //           studentInfoFirst: { $arrayElemAt: ["$studentInfo", 0] }
    //         }
    //       }
    //     ]);
        
    //     console.log("Diagnostic result:", diagnosticResult);
    //   }
  
      return res.status(200).json(response);
    } catch (error) {
      console.error("Error in getallStudents:", error);
      next(error);
    }
  };


const getStudentDetails = async (req, res, next) => {
  try {
    const { studentId } = req.body;

    if (!studentId) {
      return errorHandler(res, "Student Id is required");
    }
    const getStudentDetails = await StudentAdmission.findOne({
      _id: studentId,
    }).lean();
    const studentEducationDetails = await EducationDetails.findOne({
      userId: getStudentDetails?.userId,
    }).lean();
    if (!getStudentDetails) {
      return errorHandler(req, "Student Details Not Found");
    }
    const { __v, createdAt, updatedAt, ...removestudentDetails } =
      getStudentDetails;
    const { _id, ...removestudentEducationDetails } = studentEducationDetails;
    const response = {
      ...removestudentDetails,
      ...removestudentEducationDetails,
    };
    return successHandler(res, response);
  } catch (error) {
    next(error);
  }
};

module.exports = { getallStudents, getStudentDetails };
