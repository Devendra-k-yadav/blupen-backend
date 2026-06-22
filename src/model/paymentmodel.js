const { Schema, model } = require("mongoose");

const PaymentsSchema = new Schema(
  {
    key_id: {
      type: String,
      required: true,
    },
    paymentType: {
      type: String,
      enum: ["fee", "scholarship","registrationFee", "collegeFee", "hostelFee", "other"],
      default: "fee"
    },
    key_secret: {
      type: String,
      required: true,
      select: false,
    },
    orderId: {
      type: String,
      required: true,
      unique: true,
    },
    studentId: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
    applicationId: {
      type: Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },
    collegeId:{
      type:Schema.Types.ObjectId,
      ref:"universities"
    },
    adminId:{
      type:Schema.Types.ObjectId,
      ref:"auth"
    },
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    mobile: {
      type: String,
      required: true,
    },
    applicationId: {
      type: String,
    },
    amount: {
      type: Number,
      required: true,
    },
    txnCurr: {
      type: String,
      default: "INR",
      required: true,
    },
    paymentMethod: {
      type: String,
      enum: ["upi", "credit_card", "debit_card", "net_banking", "wallet"],
      required: true,
    },
    paymentDetails: {
      cardType: {
        type: String,
        enum: ["visa", "mastercard", "rupay", "amex", "other", null],
      },
      cardLastFour: {
        type: String,
      },
      upiId: {
        type: String,
      },
      vpa: {
        type: String,
      },
      gatewayName: {
        type: String,
      },
    },
    transactionId: {
      type: String,
    },
    referenceId: {
      type: String,
    },
    signature: {
      type: String,
      required: true,
    },
    bankId: {
      type: String,
    },
    description: {
      type: String,
    },
    udf1: {
      type: String,
    },
    udf2: {
      type: String,
    },
    
    upiIntent: {
      type: String,
    },
    utr: {
      type: String,
    },
    order_creation_date: {
      type: Date,
      default: Date.now,
    },
    transaction_time: {
      type: Date,
    },
    status: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded", "cancelled"],
      default: "pending",
    },
    errorCode: {
      type: String,
    },
    errorMessage: {
      type: String,
    },
    metadata: {
      type: Object,
    },
  },
  {
    timestamps: true,
  }
);


// PaymentsSchema.index({ orderId: 1 });
PaymentsSchema.index({ userId: 1 });
PaymentsSchema.index({ status: 1 });
PaymentsSchema.index({ transactionId: 1 });

const Payments = model("Payments", PaymentsSchema);

module.exports = Payments;
