const Application = require("../../model/applicationSchema");
const notificationdetails = require("../../model/notifications");
const StudentAdmission = require("../../model/profileinfo");
const Scholarship = require("../../model/ScholarshipSchema");
const { successHandler, errorHandler } = require("../../utils/utils");
const mongoose = require("mongoose");

const dashboardDetails = async (req, res, next) => {
  try {
    const { collegeId } = req.user;
    const { filterType, startDate, endDate } = req.body;

    const currentDate = new Date();

    if (!filterType) {
      return errorHandler(res, "filter type is required");
    }

    if (filterType === "daily" || filterType === "weekly") {
      if (startDate || endDate) {
        return errorHandler(
          res,
          `Start date and end date should not be provided for ${filterType} filter`
        );
      }
    }
    if (filterType === "custom") {
      if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);

        if (end < start) {
          return errorHandler(
            res,
            "End date cannot be greater than start date"
          );
        }
      }
    }

    let dateFilter = {};

    let previousDateFilter = {};

    if (filterType === "daily") {
      const startOfHour = new Date(currentDate.setMinutes(0, 0, 0));
      const endOfHour = new Date(currentDate.setMinutes(59, 59, 999));
      dateFilter = { createdAt: { $gte: startOfHour, $lte: endOfHour } };

      const startOfYesterday = new Date(
        currentDate.setDate(currentDate.getDate() - 1)
      );
      const endOfYesterday = new Date(currentDate.setMinutes(59, 59, 999));
      previousDateFilter = {
        createdAt: { $gte: startOfYesterday, $lte: endOfYesterday },
      };
    } else if (filterType === "weekly") {
      const startOfWeek = new Date(
        currentDate.setDate(currentDate.getDate() - currentDate.getDay())
      );
      startOfWeek.setHours(0, 0, 0, 0);
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() - 6);
      endOfWeek.setHours(23, 59, 59, 999);

      dateFilter = { createdAt: { $lte: startOfWeek, $gte: endOfWeek } };

      const startOfPrevWeek = new Date(startOfWeek);
      startOfPrevWeek.setDate(startOfPrevWeek.getDate() - 14);
      startOfPrevWeek.setHours(0, 0, 0, 0);
      const endOfPrevWeek = new Date(startOfPrevWeek);
      endOfPrevWeek.setDate(startOfPrevWeek.getDate() + 6);
      endOfPrevWeek.setHours(23, 59, 59, 999);

      previousDateFilter = {
        createdAt: { $gte: startOfPrevWeek, $lte: endOfPrevWeek },
      };
    } else if (filterType === "monthly") {
      const startOfMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        1
      ); // Start of the current month
      const endOfMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() + 1,
        0,
        23,
        59,
        59,
        999
      );

      dateFilter = { createdAt: { $gte: startOfMonth, $lte: endOfMonth } };
    } else if (filterType === "custom" && startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      dateFilter = { createdAt: { $gte: start, $lte: end } };
    }

    const totalApplications = await Application.find({
      collegeId,
      ...dateFilter,
    });
    const totalApplicationsYesterday = await Application.find({
      collegeId,
      ...previousDateFilter,
    });

    const pendingApplications = await Application.find({
      collegeId,
      status: "pending",
      ...dateFilter,
    });
    const ApprovedApplications = await Application.find({
      collegeId,
      status: "accepted",
      ...dateFilter,
    });
    const rejectedApplications = await Application.find({
      collegeId,
      status: "rejected",
      ...dateFilter,
    });

    const totalScholarships = await Scholarship.find({
      college_id: collegeId,
      ...dateFilter,
    });
    const approvedScholarships = await Scholarship.find({
      college_id: collegeId,
      approval_status: "Approved",
      ...dateFilter,
    });
    const pendingScholarships = await Scholarship.find({
      college_id: collegeId,
      approval_status: "Pending",
      ...dateFilter,
    });
    const rejectedScholarships = await Scholarship.find({
      college_id: collegeId,
      approval_status: "Rejected",
      ...dateFilter,
    });

    const pendingApplicationsYesterday = await Application.find({
      collegeId,
      status: "pending",
      ...previousDateFilter,
    });
    const ApprovedApplicationsYesterday = await Application.find({
      collegeId,
      status: "accepted",
      ...previousDateFilter,
    });
    const rejectedApplicationsYesterday = await Application.find({
      collegeId,
      status: "rejected",
      ...previousDateFilter,
    });
    const totalScholarshipsYesterday = await Scholarship.find({
      college_id: collegeId,
      ...previousDateFilter,
    });
    const approvedScholarshipsYesterday = await Scholarship.find({
      college_id: collegeId,
      approval_status: "Approved",
      ...previousDateFilter,
    });
    const pendingScholarshipsYesterday = await Scholarship.find({
      college_id: collegeId,
      approval_status: "Pending",
      ...previousDateFilter,
    });
    const rejectedScholarshipsYesterday = await Scholarship.find({
      college_id: collegeId,
      approval_status: "Rejected",
      ...previousDateFilter,
    });

    const calculatePercentageChange = (current, previous) => {
      //   if (previous.length === 0) return { change: "No data", percentage: 0 };

      if (previous.length === 0) {
        return {
          change: "increase",
          percentage: current.length
            ? ((current.length / 1) * 100).toFixed(2)
            : "0.00",
        };
      }

      const diff = current.length - previous.length;
      const percentage = ((diff / previous.length) * 100).toFixed(2);

      console.log(diff, "percentage");

      let change = "increase";
      if (percentage < 0) {
        change = "decrease";
      } else if (percentage === "0.00") {
        change = "no change";
      }

      return { change, percentage };
    };

    const {
      change: totalApplicationsChange,
      percentage: totalApplicationsPercentage,
    } = calculatePercentageChange(
      totalApplications,
      totalApplicationsYesterday
    );
    const {
      change: pendingApplicationsChange,
      percentage: pendingApplicationsPercentage,
    } = calculatePercentageChange(
      pendingApplications,
      pendingApplicationsYesterday
    );
    const {
      change: approvedApplicationsChange,
      percentage: approvedApplicationsPercentage,
    } = calculatePercentageChange(
      ApprovedApplications,
      ApprovedApplicationsYesterday
    );
    const {
      change: rejectedApplicationsChange,
      percentage: rejectedApplicationsPercentage,
    } = calculatePercentageChange(
      rejectedApplications,
      rejectedApplicationsYesterday
    );
    const {
      change: totalScholarshipsChange,
      percentage: totalScholarshipsPercentage,
    } = calculatePercentageChange(
      totalScholarships,
      totalScholarshipsYesterday
    );
    const {
      change: pendingScholarshipsChange,
      percentage: pendingScholarshipsPercentage,
    } = calculatePercentageChange(
      pendingScholarships,
      pendingScholarshipsYesterday
    );
    const {
      change: approvedScholarshipsChange,
      percentage: approvedScholarshipsPercentage,
    } = calculatePercentageChange(
      approvedScholarships,
      approvedScholarshipsYesterday
    );
    const {
      change: rejectedScholarshipsChange,
      percentage: rejectedScholarshipsPercentage,
    } = calculatePercentageChange(
      rejectedScholarships,
      rejectedScholarshipsYesterday
    );

    const categorybyapplication = await StudentAdmission.find({});

    const casteMap = categorybyapplication.reduce((acc, student) => {
      acc[student.userId] = student.caste?.toLowerCase();
      return acc;
    }, {});

    const generalcategory = [];
    const obccategory = [];
    const othercategory = [];

    totalApplications.forEach((application) => {
      const caste = casteMap[application.studentId];
      if (caste === "general") {
        generalcategory.push(application);
      } else if (caste === "obs") {
        obccategory.push(application);
      } else {
        othercategory.push(application);
      }
    });

    const generalPercentage =
      (generalcategory.length / totalApplications.length) * 100;
    const obcPercentage = (obccategory.length / totalApplications.length) * 100;
    const otherspercentage =
      (othercategory.length / totalApplications.length) * 100;

    const approvedscholorshippercentage =
      (approvedScholarships?.length /
        (approvedScholarships?.length +
          pendingScholarships?.length +
          rejectedScholarships?.length)) *
      100;
    const pendingscholorshippercentage =
      (pendingScholarships?.length /
        (approvedScholarships?.length +
          pendingScholarships?.length +
          rejectedScholarships?.length)) *
      100;
    const rejectedscholorshippercentage =
      (rejectedScholarships?.length /
        (approvedScholarships?.length +
          pendingScholarships?.length +
          rejectedScholarships?.length)) *
      100;

    const response = {
      totalPayments: 0,
      applications: {
        totalApplicationsdata: {
          totalApplications: totalApplications?.length,
          ...(filterType === "daily" || filterType === "weekly"
            ? {
                change: totalApplicationsChange,
                percentage: totalApplicationsPercentage,
              }
            : {}),
        },
        pendingApplications: {
          pendingApplications: pendingApplications?.length,
          ...(filterType === "daily" || filterType === "weekly"
            ? {
                change: pendingApplicationsChange,
                percentage: pendingApplicationsPercentage,
              }
            : {}),
        },
        approvedApplications: {
          approvedApplications: ApprovedApplications?.length,
          ...(filterType === "daily" || filterType === "weekly"
            ? {
                change: approvedApplicationsChange,
                percentage: approvedApplicationsPercentage,
              }
            : {}),
        },
        rejectedApplications: {
          rejectedApplications: rejectedApplications?.length,
          ...(filterType === "daily" || filterType === "weekly"
            ? {
                change: rejectedApplicationsChange,
                percentage: rejectedApplicationsPercentage,
              }
            : {}),
        },
      },
      scholorships: {
        totalScholarships: {
          totalScholarships: totalScholarships?.length,
          ...(filterType === "daily" || filterType === "weekly"
            ? {
                change: totalScholarshipsChange,
                percentage: totalScholarshipsPercentage,
              }
            : {}),
        },
        approvedScholarships: {
          approvedScholarships: approvedScholarships?.length,
          ...(filterType === "daily" || filterType === "weekly"
            ? {
                change: approvedScholarshipsChange,
                percentage: approvedScholarshipsPercentage,
              }
            : {}),
        },
        pendingScholarships: {
          totalScholarships: pendingScholarships?.length,
          ...(filterType === "daily" || filterType === "weekly"
            ? {
                change: pendingScholarshipsChange,
                percentage: pendingScholarshipsPercentage,
              }
            : {}),
        },
        rejectedScholarships: {
          totalScholarships: rejectedScholarships?.length,
          ...(filterType === "daily" || filterType === "weekly"
            ? {
                change: rejectedScholarshipsChange,
                percentage: rejectedScholarshipsPercentage,
              }
            : {}),
        },
      },

      applicationsbasedoncategory: {
        obc: {
          count: obccategory.length,
          percentage: obcPercentage ? obcPercentage.toFixed(2) : "0.00",
        },
        general: {
          count: generalcategory.length,
          percentage: generalPercentage ? generalPercentage.toFixed(2) : "0.00",
        },
        scst: {
          count: othercategory.length,
          percentage: otherspercentage ? otherspercentage.toFixed(2) : "0.00",
        },
      },
      scholorshipsGraph: {
        total: {
          totalScholarships: totalScholarships?.length,
        },
        approved: {
          approvedScholarships: approvedScholarships?.length,
          percentage: approvedscholorshippercentage
            ? approvedscholorshippercentage.toFixed(2)
            : "0.00",
        },
        pending: {
          pendingscholarships: pendingScholarships?.length,
          percentage: pendingscholorshippercentage
            ? pendingscholorshippercentage.toFixed(2)
            : "0.00",
        },
        rejected: {
          pendingscholarships: rejectedScholarships?.length,
          percentage: rejectedscholorshippercentage
            ? rejectedscholorshippercentage.toFixed(2)
            : "0.00",
        },
      },
    };

    successHandler(res, response);
  } catch (error) {
    next(error);
  }
};

const admindashboardDetails = async (req, res, next) => {
  try {
    const { collegeId, role } = req.user;
    const { filterType, startDate, endDate } = req.body;

    const collegeFilter = role === "superadmin" ? {} : { collegeId };
    const scholarshipFilter =
      role === "superadmin" ? {} : { college_id: collegeId };

    const currentDate = new Date();

    if (!filterType) {
      return errorHandler(res, "filter type is required");
    }

    if (filterType === "daily" || filterType === "weekly") {
      if (startDate || endDate) {
        return errorHandler(
          res,
          `Start date and end date should not be provided for ${filterType} filter`
        );
      }
    }
    if (filterType === "custom") {
      if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);

        if (end < start) {
          return errorHandler(
            res,
            "End date cannot be greater than start date"
          );
        }
      }
    }

    let dateFilter = {};

    let previousDateFilter = {};

    if (filterType === "daily") {
      const startOfHour = new Date(currentDate.setMinutes(0, 0, 0));
      const endOfHour = new Date(currentDate.setMinutes(59, 59, 999));
      dateFilter = { createdAt: { $gte: startOfHour, $lte: endOfHour } };

      const startOfYesterday = new Date(
        currentDate.setDate(currentDate.getDate() - 1)
      );
      const endOfYesterday = new Date(currentDate.setMinutes(59, 59, 999));
      previousDateFilter = {
        createdAt: { $gte: startOfYesterday, $lte: endOfYesterday },
      };
    } else if (filterType === "weekly") {
      const startOfWeek = new Date(
        currentDate.setDate(currentDate.getDate() - currentDate.getDay())
      );
      startOfWeek.setHours(0, 0, 0, 0);
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() - 6);
      endOfWeek.setHours(23, 59, 59, 999);

      dateFilter = { createdAt: { $lte: startOfWeek, $gte: endOfWeek } };

      const startOfPrevWeek = new Date(startOfWeek);
      startOfPrevWeek.setDate(startOfPrevWeek.getDate() - 14);
      startOfPrevWeek.setHours(0, 0, 0, 0);
      const endOfPrevWeek = new Date(startOfPrevWeek);
      endOfPrevWeek.setDate(startOfPrevWeek.getDate() + 6);
      endOfPrevWeek.setHours(23, 59, 59, 999);

      previousDateFilter = {
        createdAt: { $gte: startOfPrevWeek, $lte: endOfPrevWeek },
      };
    } else if (filterType === "monthly") {
      const startOfMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        1
      ); // Start of the current month
      const endOfMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() + 1,
        0,
        23,
        59,
        59,
        999
      );

      dateFilter = { createdAt: { $gte: startOfMonth, $lte: endOfMonth } };
    } else if (filterType === "custom" && startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      dateFilter = { createdAt: { $gte: start, $lte: end } };
    }

    const totalApplications = await Application.find({
      ...collegeFilter,
      ...dateFilter,
    });
    const totalApplicationsYesterday = await Application.find({
      collegeId,
      ...previousDateFilter,
    });

    const pendingApplications = await Application.find({
      collegeId,
      status: "pending",
      ...dateFilter,
    });
    const ApprovedApplications = await Application.find({
      collegeId,
      status: "accepted",
      ...dateFilter,
    });
    const rejectedApplications = await Application.find({
      collegeId,
      status: "rejected",
      ...dateFilter,
    });

    const totalScholarships = await Scholarship.find({
      college_id: collegeId,
      ...dateFilter,
    });
    const approvedScholarships = await Scholarship.find({
      college_id: collegeId,
      approval_status: "Approved",
      ...dateFilter,
    });
    const pendingScholarships = await Scholarship.find({
      college_id: collegeId,
      approval_status: "Pending",
      ...dateFilter,
    });
    const rejectedScholarships = await Scholarship.find({
      college_id: collegeId,
      approval_status: "Rejected",
      ...dateFilter,
    });

    const pendingApplicationsYesterday = await Application.find({
      collegeId,
      status: "pending",
      ...previousDateFilter,
    });
    const ApprovedApplicationsYesterday = await Application.find({
      collegeId,
      status: "accepted",
      ...previousDateFilter,
    });
    const rejectedApplicationsYesterday = await Application.find({
      collegeId,
      status: "rejected",
      ...previousDateFilter,
    });
    const totalScholarshipsYesterday = await Scholarship.find({
      college_id: collegeId,
      ...previousDateFilter,
    });
    const approvedScholarshipsYesterday = await Scholarship.find({
      college_id: collegeId,
      approval_status: "Approved",
      ...previousDateFilter,
    });
    const pendingScholarshipsYesterday = await Scholarship.find({
      college_id: collegeId,
      approval_status: "Pending",
      ...previousDateFilter,
    });
    const rejectedScholarshipsYesterday = await Scholarship.find({
      college_id: collegeId,
      approval_status: "Rejected",
      ...previousDateFilter,
    });

    const calculatePercentageChange = (current, previous) => {
      //   if (previous.length === 0) return { change: "No data", percentage: 0 };

      if (previous.length === 0) {
        return {
          change: "increase",
          percentage: current.length
            ? ((current.length / 1) * 100).toFixed(2)
            : "0.00",
        };
      }

      const diff = current.length - previous.length;
      const percentage = ((diff / previous.length) * 100).toFixed(2);

      console.log(diff, "percentage");

      let change = "increase";
      if (percentage < 0) {
        change = "decrease";
      } else if (percentage === "0.00") {
        change = "no change";
      }

      return { change, percentage };
    };

    const {
      change: totalApplicationsChange,
      percentage: totalApplicationsPercentage,
    } = calculatePercentageChange(
      totalApplications,
      totalApplicationsYesterday
    );
    const {
      change: pendingApplicationsChange,
      percentage: pendingApplicationsPercentage,
    } = calculatePercentageChange(
      pendingApplications,
      pendingApplicationsYesterday
    );
    const {
      change: approvedApplicationsChange,
      percentage: approvedApplicationsPercentage,
    } = calculatePercentageChange(
      ApprovedApplications,
      ApprovedApplicationsYesterday
    );
    const {
      change: rejectedApplicationsChange,
      percentage: rejectedApplicationsPercentage,
    } = calculatePercentageChange(
      rejectedApplications,
      rejectedApplicationsYesterday
    );
    const {
      change: totalScholarshipsChange,
      percentage: totalScholarshipsPercentage,
    } = calculatePercentageChange(
      totalScholarships,
      totalScholarshipsYesterday
    );
    const {
      change: pendingScholarshipsChange,
      percentage: pendingScholarshipsPercentage,
    } = calculatePercentageChange(
      pendingScholarships,
      pendingScholarshipsYesterday
    );
    const {
      change: approvedScholarshipsChange,
      percentage: approvedScholarshipsPercentage,
    } = calculatePercentageChange(
      approvedScholarships,
      approvedScholarshipsYesterday
    );
    const {
      change: rejectedScholarshipsChange,
      percentage: rejectedScholarshipsPercentage,
    } = calculatePercentageChange(
      rejectedScholarships,
      rejectedScholarshipsYesterday
    );

    const categorybyapplication = await StudentAdmission.find({});

    const casteMap = categorybyapplication.reduce((acc, student) => {
      acc[student.userId] = student.caste?.toLowerCase();
      return acc;
    }, {});

    const generalcategory = [];
    const obccategory = [];
    const othercategory = [];

    totalApplications.forEach((application) => {
      const caste = casteMap[application.studentId];
      if (caste === "general") {
        generalcategory.push(application);
      } else if (caste === "obs") {
        obccategory.push(application);
      } else {
        othercategory.push(application);
      }
    });

    const generalPercentage =
      (generalcategory.length / totalApplications.length) * 100;
    const obcPercentage = (obccategory.length / totalApplications.length) * 100;
    const otherspercentage =
      (othercategory.length / totalApplications.length) * 100;

    const approvedscholorshippercentage =
      (approvedScholarships?.length /
        (approvedScholarships?.length +
          pendingScholarships?.length +
          rejectedScholarships?.length)) *
      100;
    const pendingscholorshippercentage =
      (pendingScholarships?.length /
        (approvedScholarships?.length +
          pendingScholarships?.length +
          rejectedScholarships?.length)) *
      100;
    const rejectedscholorshippercentage =
      (rejectedScholarships?.length /
        (approvedScholarships?.length +
          pendingScholarships?.length +
          rejectedScholarships?.length)) *
      100;

    const response = {
      totalPayments: 0,
      applications: {
        totalApplicationsdata: {
          totalApplications: totalApplications?.length,
          ...(filterType === "daily" || filterType === "weekly"
            ? {
                change: totalApplicationsChange,
                percentage: totalApplicationsPercentage,
              }
            : {}),
        },
        pendingApplications: {
          pendingApplications: pendingApplications?.length,
          ...(filterType === "daily" || filterType === "weekly"
            ? {
                change: pendingApplicationsChange,
                percentage: pendingApplicationsPercentage,
              }
            : {}),
        },
        approvedApplications: {
          approvedApplications: ApprovedApplications?.length,
          ...(filterType === "daily" || filterType === "weekly"
            ? {
                change: approvedApplicationsChange,
                percentage: approvedApplicationsPercentage,
              }
            : {}),
        },
        rejectedApplications: {
          rejectedApplications: rejectedApplications?.length,
          ...(filterType === "daily" || filterType === "weekly"
            ? {
                change: rejectedApplicationsChange,
                percentage: rejectedApplicationsPercentage,
              }
            : {}),
        },
      },
      scholorships: {
        totalScholarships: {
          totalScholarships: totalScholarships?.length,
          ...(filterType === "daily" || filterType === "weekly"
            ? {
                change: totalScholarshipsChange,
                percentage: totalScholarshipsPercentage,
              }
            : {}),
        },
        approvedScholarships: {
          approvedScholarships: approvedScholarships?.length,
          ...(filterType === "daily" || filterType === "weekly"
            ? {
                change: approvedScholarshipsChange,
                percentage: approvedScholarshipsPercentage,
              }
            : {}),
        },
        pendingScholarships: {
          totalScholarships: pendingScholarships?.length,
          ...(filterType === "daily" || filterType === "weekly"
            ? {
                change: pendingScholarshipsChange,
                percentage: pendingScholarshipsPercentage,
              }
            : {}),
        },
        rejectedScholarships: {
          totalScholarships: rejectedScholarships?.length,
          ...(filterType === "daily" || filterType === "weekly"
            ? {
                change: rejectedScholarshipsChange,
                percentage: rejectedScholarshipsPercentage,
              }
            : {}),
        },
      },

      applicationsbasedoncategory: {
        obc: {
          count: obccategory.length,
          percentage: obcPercentage ? obcPercentage.toFixed(2) : "0.00",
        },
        general: {
          count: generalcategory.length,
          percentage: generalPercentage ? generalPercentage.toFixed(2) : "0.00",
        },
        scst: {
          count: othercategory.length,
          percentage: otherspercentage ? otherspercentage.toFixed(2) : "0.00",
        },
      },
      scholorshipsGraph: {
        total: {
          totalScholarships: totalScholarships?.length,
        },
        approved: {
          approvedScholarships: approvedScholarships?.length,
          percentage: approvedscholorshippercentage
            ? approvedscholorshippercentage.toFixed(2)
            : "0.00",
        },
        pending: {
          pendingscholarships: pendingScholarships?.length,
          percentage: pendingscholorshippercentage
            ? pendingscholorshippercentage.toFixed(2)
            : "0.00",
        },
        rejected: {
          pendingscholarships: rejectedScholarships?.length,
          percentage: rejectedscholorshippercentage
            ? rejectedscholorshippercentage.toFixed(2)
            : "0.00",
        },
      },
    };

    successHandler(res, response);
  } catch (error) {
    next(error);
  }
};

const studentsdata = async (req, res, next) => {
  try {
    const { collegeId } = req.user;

    const today = new Date();

    // Generate an array of the past 7 days in the format YYYY-MM-DD
    const past7Days = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      past7Days.push(date.toISOString().split("T")[0]); // Get only the date part (YYYY-MM-DD)
    }

    // MongoDB aggregation query
    const studentapplications = await Application.aggregate([
      {
        $match: {
          collegeId: new mongoose.Types.ObjectId(String(collegeId)),
          applicationDate: { $gte: new Date(past7Days[6]) },
        },
      },
      {
        $group: {
          _id: {
            date: {
              $dateToString: { format: "%Y-%m-%d", date: "$applicationDate" },
            },
          },
          applied: { $sum: 1 }, // Count all applications per day
          approved: {
            $sum: { $cond: [{ $eq: ["$status", "accepted"] }, 1, 0] },
          },
          rejected: {
            $sum: { $cond: [{ $eq: ["$status", "rejected"] }, 1, 0] },
          },
          pending: {
            $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] },
          },
        },
      },
      {
        $sort: { "_id.date": 1 },
      },
    ]);

    // Create a result map to hold the counts for each date
    const resultMap = {};

    studentapplications.forEach((entry) => {
      resultMap[entry._id.date] = {
        applied: entry.applied,
        approved: entry.approved,
        rejected: entry.rejected,
        pending: entry.pending,
      };
    });

    // Prepare final data with results for all past 7 days
    const finalData = past7Days.map((date) => ({
      date,
      applied: resultMap[date]?.applied || 0,
      approved: resultMap[date]?.approved || 0,
      rejected: resultMap[date]?.rejected || 0,
      pending: resultMap[date]?.pending || 0,
    }));

    // Send the final result as a response
    successHandler(res, finalData);
  } catch (error) {
    next(error);
  }
};

const notifications = async (req, res, next) => {
  try {
    const { collegeId } = req.user;
    const notificationDetails = await notificationdetails
      .find({ collegeId: collegeId })
      .sort({ timestamp: -1 })
      .select("message timestamp type title");

    successHandler(res, notificationDetails);
  } catch (error) {
    next(error);
  }
};

module.exports = { dashboardDetails, studentsdata, notifications };
