const mongoose = require("mongoose");
const { ApiLog } = require("../model/apiLog");
const { successHandler, errorHandler } = require("../utils/utils");

// GET /api/super-admin/logs?page=1&pageSize=20&status=failure&method=POST&userId=xxx&startDate=2026-03-01&endDate=2026-03-17
const getAllLogs = async (req, res, next) => {
  const {
    page = 1,
    pageSize = 10,
    status,
    method,
    userId,
    role,
    startDate,
    endDate,
    endpoint,
  } = req.query;

  const parsedPage = parseInt(page);
  const parsedPageSize = parseInt(pageSize);
  const skip = (parsedPage - 1) * parsedPageSize;

  const query = {};
  if (status) query.status = status;
  if (method) query.method = method.toUpperCase();
  if (userId) {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ success: false,  message: "Invalid userId format" });
    }
    query.userId = userId;
  }
  
  if (role) query.userRole = role;
  if (endpoint) query.endpoint = { $regex: endpoint, $options: "i" };
  if (startDate || endDate) {
    query.timestamp = {};
    if (startDate) query.timestamp.$gte = new Date(startDate);
    if (endDate) query.timestamp.$lte = new Date(endDate);
  }

  const [totalCount, logs] = await Promise.all([
    ApiLog.countDocuments(query),
    ApiLog.find(query)
      .populate({ path: "userId", select: "userName email role" })
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parsedPageSize)
      .lean(),
  ]);

  const pagination = {
    currentPage: parsedPage,
    pageSize: parsedPageSize,
    totalItems: totalCount,
    totalPages: Math.ceil(totalCount / parsedPageSize),
  };

  successHandler(
    res,
    logs,
    "Logs Fetched Successfully",
    200,
    "Success",
    pagination,
  );
};

// GET /api/super-admin/logs/stats  — summary cards for dashboard
const getLogStats = async (req, res, next) => {
  const { startDate, endDate } = req.query;

  const dateFilter = {};
  if (startDate || endDate) {
    dateFilter.timestamp = {};
    if (startDate) dateFilter.timestamp.$gte = new Date(startDate);
    if (endDate) dateFilter.timestamp.$lte = new Date(endDate);
  }

  const [total, success, failure, error, avgResponseTime] = await Promise.all([
    ApiLog.countDocuments(dateFilter),
    ApiLog.countDocuments({ ...dateFilter, status: "success" }),
    ApiLog.countDocuments({ ...dateFilter, status: "failure" }),
    ApiLog.countDocuments({ ...dateFilter, status: "error" }),
    ApiLog.aggregate([
      { $match: dateFilter },
      { $group: { _id: null, avg: { $avg: "$responseTime" } } },
    ]),
  ]);

  const stats = {
    total,
    success,
    failure,
    error,
    avgResponseTime: avgResponseTime[0]?.avg?.toFixed(2) || 0,
  };

  successHandler(res, stats, "Log Stats Fetched Successfully", 200, "Success");
};

// GET /api/super-admin/logs/:logId  — single log detail
const getLogById = async (req, res, next) => {
  const { logId } = req.params;
  const log = await ApiLog.findById(logId)
    .populate({
      path: "userId",
      select: "userName email role adminDesignation",
    })
    .lean();

  if (!log) return next(new ErrorHandler("Log not found", 404));

  successHandler(res, log, "Log Fetched Successfully", 200, "Success");
};

// GET /api/super-admin/logs/user/:userId  — all activity of a specific user
const getLogsByUser = async (req, res, next) => {
  const { userId } = req.params;
  const { page = 1, pageSize = 20 } = req.query;
  const parsedPage = parseInt(page);
  const parsedPageSize = parseInt(pageSize);
  const skip = (parsedPage - 1) * parsedPageSize;

  const [totalCount, logs] = await Promise.all([
    ApiLog.countDocuments({ userId }),
    ApiLog.find({ userId })
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parsedPageSize)
      .lean(),
  ]);

  const pagination = {
    currentPage: parsedPage,
    pageSize: parsedPageSize,
    totalItems: totalCount,
    totalPages: Math.ceil(totalCount / parsedPageSize),
  };

  successHandler(
    res,
    logs,
    "User Logs Fetched Successfully",
    200,
    "Success",
    pagination,
  );
};

module.exports = { getAllLogs, getLogStats, getLogById, getLogsByUser };
