// routes/paymentRoutes.js
const express = require("express");
const router = express.Router();
const paymentController = require("../controller/admin/payments");

const {
  authMiddleware,
  customerMiddleware,
} = require("../middlewares/authMiddleware");


router.post(
  "/get-all-transactions",
  customerMiddleware,
  paymentController.getAllTransactions
);
router.post(
  "/pay-fee",
  authMiddleware,
  paymentController.payFee
);

router.post(
  "/get-transaction-details",
  customerMiddleware,
  paymentController.getTransactionDetails
);

router.post(
  "/get-all-college-transactions",
  customerMiddleware,
  paymentController.collegeAllTransactions
);

router.post(
  "/get-excel-download",
  customerMiddleware,
  paymentController.downloadTransactionsExcel
);

module.exports = router;
