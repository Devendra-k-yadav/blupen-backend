const { Schema, model } = require("mongoose");

const PaymentsSchema = new Schema({
  key_id: {
    type: String,
  },
  orderId: {
    type: String,
  },
  name: {
    type: String,
  },
  email: {
    type: String,
  },
  mobile: {
    type: String,
  },
  applicationId: {
    type: String,
  },
  amount: {
    type: Number,
  },
  transactionId: {
    type: String,
  },
  referenceId: {
    type: String,
  },
  utr: {
    type: String,
  },
  order_creation_date: {
    type: String,
  },
  Transaction_time: {
    type: String,
  },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },
});

const Payments = model("Payments", PaymentsSchema);

module.exports = Payments;
