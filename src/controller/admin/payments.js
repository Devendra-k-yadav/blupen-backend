// controllers/paymentController.js
const { randomString } = require("../../helper/uploadHelpers");
const Payments = require("../../model/paymentmodel");
const { successHandler } = require("../../utils/utils");
const ExcelJS = require("exceljs");

const payFee = async (req, res, next) => {
  try {
    const {
      applicationId,
      collegeId,
      adminId,
      name,
      email,
      mobile,
      amount,
      paymentMethod,
      paymentDetails,
      signature,
      transaction_time,
      description,
      metadata,
    } = req.body;

    const { userId } = req.user;

    const payment = new Payments({
      key_id: randomString(),
      key_secret: randomString(),
      orderId: randomString(),
      studentId: userId,
      applicationId,
      collegeId,
      adminId,
      name,
      email,
      mobile,
      amount,
      paymentMethod,
      paymentDetails,
      signature,
      transaction_time,
      description,
      metadata,
      paymentType: "registrationFee",
      status: "pending",
    });

    const savedPayment = await payment.save();

    return successHandler(res,savedPayment,"Registration fee payment created successfully")

  } catch (error) {
    next(error);
  }
};

const getAllTransactions = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      transactionType,
      status,
      search,
      startDate,
      endDate,
      paymentMethod,
      minAmount,
      maxAmount,
    } = req.body;

    const filter = {};

    if (transactionType) {
      filter.paymentType = transactionType;
    }

    // Add status filter if provided
    if (status) {
      filter.status = status;
    }

    // Add payment method filter if provided
    if (paymentMethod) {
      filter.paymentMethod = paymentMethod;
    }

    // Add amount range filter if provided
    if (minAmount || maxAmount) {
      filter.amount = {};
      if (minAmount) filter.amount.$gte = Number(minAmount);
      if (maxAmount) filter.amount.$lte = Number(maxAmount);
    }

    // Add date range filter if provided
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const endDateObj = new Date(endDate);
        endDateObj.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = endDateObj;
      }
    }

    // Add search filter if provided
    if (search) {
      const searchRegex = new RegExp(search, "i");
      filter.$or = [
        { orderId: searchRegex },
        { transactionId: searchRegex },
        { name: searchRegex },
        { email: searchRegex },
        { mobile: searchRegex },
      ];
    }

    // Calculate pagination parameters
    const pageNumber = parseInt(page);
    const limitNumber = parseInt(limit);
    const skip = (pageNumber - 1) * limitNumber;

    // Fetch transactions with pagination
    const transactions = await Payments.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNumber)
      .populate("studentId", "name email mobile")
      .populate("applicationId", "applicationNumber")
      .populate("collegeId", "name")
      .lean();

    // Format the transactions for response
    const formattedTransactions = transactions.map((transaction) => ({
      id: transaction?._id,
      transaction_id: transaction.orderId,
      amount: transaction.amount,
      type: transaction.paymentType === "fee" ? "Debit" : "Credit",
      method:
        transaction.paymentMethod?.toUpperCase() ||
        transaction.paymentDetails?.gatewayName ||
        "Bank",
      timestamp: transaction.transaction_time || transaction.createdAt,
      status: mapStatusToUI(transaction.status),
      // Include additional fields that might be useful
      student_name: transaction.name,
      email: transaction.email,
      mobile: transaction.mobile,
      application_number: transaction.applicationId?.applicationNumber,
      college: transaction.collegeId?.name,
    }));

    // Get the total count of transactions matching the filter
    const totalTransactions = await Payments.countDocuments(filter);

    const pagination = {
      currentPage: pageNumber,
      pageSize: limitNumber,
      totalItems: totalTransactions,
      totalPages: Math.ceil(totalTransactions / limitNumber),
    };

    return successHandler(
      res,
      formattedTransactions,
      "Fetched All Transactions Successfully",
      200,
      "Success",
      pagination
    );
  } catch (error) {
    next(error);
  }
};

const downloadTransactionsExcel = async (req, res, next) => {
  try {
    const {
      transactionType,
      status,
      search,
      startDate,
      endDate,
      paymentMethod,
      minAmount,
      maxAmount,
    } = req.body;

    const filter = {};

    // Apply filters using the same logic as getAllTransactions
    if (transactionType) {
      filter.paymentType = transactionType;
    }

    if (status) {
      filter.status = status;
    }

    if (paymentMethod) {
      filter.paymentMethod = paymentMethod;
    }

    if (minAmount || maxAmount) {
      filter.amount = {};
      if (minAmount) filter.amount.$gte = Number(minAmount);
      if (maxAmount) filter.amount.$lte = Number(maxAmount);
    }

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const endDateObj = new Date(endDate);
        endDateObj.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = endDateObj;
      }
    }

    if (search) {
      const searchRegex = new RegExp(search, "i");
      filter.$or = [
        { orderId: searchRegex },
        { transactionId: searchRegex },
        { name: searchRegex },
        { email: searchRegex },
        { mobile: searchRegex },
      ];
    }

    // Get all transactions matching the filter (no pagination for excel download)
    const transactions = await Payments.find(filter)
      .sort({ createdAt: -1 })
      .populate("studentId", "name email mobile")
      .populate("applicationId", "applicationNumber")
      .populate("collegeId", "name")
      .lean();

    // Create a new Excel workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Transactions");

    // Define columns for the Excel sheet
    worksheet.columns = [
      { header: "Transaction ID", key: "transaction_id", width: 20 },
      { header: "Amount", key: "amount", width: 15 },
      { header: "Type", key: "type", width: 10 },
      { header: "Method", key: "method", width: 15 },
      { header: "Date & Time", key: "timestamp", width: 20 },
      { header: "Status", key: "status", width: 15 },
      { header: "Student Name", key: "student_name", width: 20 },
      { header: "Email", key: "email", width: 25 },
      { header: "Mobile", key: "mobile", width: 15 },
      { header: "Application Number", key: "application_number", width: 20 },
      { header: "College", key: "college", width: 25 },
    ];

    // Style header row
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFE5E5E5" },
    };

    // Add data to worksheet
    transactions.forEach((transaction) => {
      worksheet.addRow({
        transaction_id: transaction.orderId,
        amount: transaction.amount,
        type: transaction.paymentType === "fee" ? "Debit" : "Credit",
        method:
          transaction.paymentMethod?.toUpperCase() ||
          transaction.paymentDetails?.gatewayName ||
          "Bank",
        timestamp: formatDateTime(
          transaction.transaction_time || transaction.createdAt
        ),
        status: mapStatusToUI(transaction.status),
        student_name: transaction.name || transaction.studentId?.name || "",
        email: transaction.email || transaction.studentId?.email || "",
        mobile: transaction.mobile || transaction.studentId?.mobile || "",
        application_number: transaction.applicationId?.applicationNumber || "",
        college: transaction.collegeId?.name || "",
      });
    });

    // Format the amount column
    worksheet.getColumn("amount").numFmt = "₹#,##0.00";

    // Set filename based on date range or current date
    const today = new Date();
    const dateString = today.toISOString().split("T")[0];
    let filename = `Transactions_${dateString}.xlsx`;

    if (startDate && endDate) {
      const start = new Date(startDate).toISOString().split("T")[0];
      const end = new Date(endDate).toISOString().split("T")[0];
      filename = `Transactions_${start}_to_${end}.xlsx`;
    }

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader("Content-Disposition", `attachment; filename=${filename}`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    next(error);
  }
};

const getTransactionDetails = async (req, res) => {
  try {
    const { transactionId, id } = req.body;

    // Find the transaction by orderId or transactionId
    const transaction = await Payments.findOne({
      $or: [
        { orderId: transactionId },
        { transactionId: transactionId },
        { _id: id },
      ],
    })
      .populate("studentId", "name email mobile")
      .populate("applicationId")
      .populate("collegeId", "name")
      .populate("adminId", "name email")
      .lean();

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    // Format the transaction details
    const transactionDetails = {
      transaction_id: transaction.orderId,
      reference_id: transaction.transactionId,
      payment_type: transaction.paymentType,
      amount: transaction.amount,
      name: transaction?.name,
      email: transaction.email,
      currency: transaction.txnCurr,
      orderId: transaction?.orderId,
      status: transaction.status,
      payment_method: transaction.paymentMethod,
      payment_details: transaction.paymentDetails,
      created_at: transaction.createdAt,
      transaction_time: transaction.transaction_time,
      //   student: {
      //     id: transaction.studentId?._id,
      //     name: transaction.name,
      //     email: transaction.email,
      //     mobile: transaction.mobile,
      //   },
      //   application: {
      //     id: transaction.applicationId?._id,
      //     number: transaction.applicationId?.applicationNumber,
      //   },
      //   college: {
      //     id: transaction.collegeId?._id,
      //     name: transaction.collegeId?.name,
      //   },
      //   processed_by: transaction.adminId
      //     ? {
      //         id: transaction.adminId?._id,
      //         name: transaction.adminId?.name,
      //         email: transaction.adminId?.email,
      //       }
      //     : null,
      utr: transaction.utr,
      gateway_response: {
        signature: transaction.signature,
        bank_id: transaction.bankId,
        error_code: transaction.errorCode,
        error_message: transaction.errorMessage,
      },
      metadata: transaction.metadata,
    };

    return res.status(200).json({
      success: true,
      data: transactionDetails,
    });
  } catch (error) {
    console.error("Error fetching transaction details:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch transaction details",
      error: error.message,
    });
  }
};

const collegeAllTransactions = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      transactionType,
      status,
      search,
      startDate,
      endDate,
      paymentMethod,
      minAmount,
      maxAmount,
    } = req.body;

    const { collegeId } = req.user;

    const filter = {};

    if (collegeId) {
      filter.collegeId = collegeId;
      filter.paymentType = "fee";
    }

    if (transactionType) {
      filter.paymentType = transactionType;
    }

    // Add status filter if provided
    if (status) {
      filter.status = status;
    }

    // Add payment method filter if provided
    if (paymentMethod) {
      filter.paymentMethod = paymentMethod;
    }

    // Add amount range filter if provided
    if (minAmount || maxAmount) {
      filter.amount = {};
      if (minAmount) filter.amount.$gte = Number(minAmount);
      if (maxAmount) filter.amount.$lte = Number(maxAmount);
    }

    // Add date range filter if provided
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const endDateObj = new Date(endDate);
        endDateObj.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = endDateObj;
      }
    }

    // Add search filter if provided
    if (search) {
      const searchRegex = new RegExp(search, "i");
      filter.$or = [
        { orderId: searchRegex },
        { transactionId: searchRegex },
        { name: searchRegex },
        { email: searchRegex },
        { mobile: searchRegex },
      ];
    }

    // Calculate pagination parameters
    const pageNumber = parseInt(page);
    const limitNumber = parseInt(limit);
    const skip = (pageNumber - 1) * limitNumber;

    // Fetch transactions with pagination
    const transactions = await Payments.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNumber)
      .populate("studentId", "name email mobile")
      .populate("applicationId", "applicationNumber")
      .populate("collegeId", "name")
      .lean();

    // Format the transactions for response
    const formattedTransactions = transactions.map((transaction) => ({
      id: transaction?._id,
      transaction_id: transaction.orderId,
      amount: transaction.amount,
      type: transaction.paymentType === "fee" ? "Debit" : "Credit",
      method:
        transaction.paymentMethod?.toUpperCase() ||
        transaction.paymentDetails?.gatewayName ||
        "Bank",
      timestamp: transaction.transaction_time || transaction.createdAt,
      status: mapStatusToUI(transaction.status),
      // Include additional fields that might be useful
      student_name: transaction.name,
      email: transaction.email,
      mobile: transaction.mobile,
      application_number: transaction.applicationId?.applicationNumber,
      college: transaction.collegeId?.name,
    }));

    // Get the total count of transactions matching the filter
    const totalTransactions = await Payments.countDocuments(filter);

    const pagination = {
      currentPage: pageNumber,
      pageSize: limitNumber,
      totalItems: totalTransactions,
      totalPages: Math.ceil(totalTransactions / limitNumber),
    };

    return successHandler(
      res,
      formattedTransactions,
      "Fetched All Transactions Successfully",
      200,
      "Success",
      pagination
    );
  } catch (error) {
    next(error);
  }
};

function mapStatusToUI(status) {
  switch (status) {
    case "paid":
      return "Completed";
    case "pending":
      return "Processing";
    case "failed":
      return "Failed";
    case "refunded":
      return "Reversal";
    case "cancelled":
      return "Cancelled";
    default:
      return "Unknown";
  }
}

module.exports = {
  getAllTransactions,
  getTransactionDetails,
  collegeAllTransactions,
  downloadTransactionsExcel,
  payFee
};
