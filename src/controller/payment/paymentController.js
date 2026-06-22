// class paymentController {
//   do_payment = async (req, res) => {
//     const clientId = process.env.payment_clientId;
//     const apiSECRETkey = process.env.payment_apiSECRETkey;
//     const apiSALTkey = process.env.payment_apiSALTkey;
//     const apiAESkey = process.env.payment_apiAESkey;

//     const salt = apiSALTkey;
//     const key = apiAESkey;
//     const { orderId, price } = req.body;
//     const currentUser = req.user;

//     const isAlreadyProcessed = await authOrder.findOne({ orderId });

//     if (
//       isAlreadyProcessed?.payment_status === "failed" ||
//       isAlreadyProcessed?.payment_status === "paid"
//     ) {
//       return responseReturn(res, 401, {
//         url: null,
//         amount: null,
//       });
//     }

//     // const price = amount;

//     // console.log("price ===> ", price, "orderId===> ", orderId);

//     function getSignature(
//       key_id,
//       key_secret,
//       txncurr,
//       amount,
//       name,
//       email,
//       mobile
//     ) {
//       // Combine all the data into the message
//       const message =
//         key_id + key_secret + txncurr + amount + name + email + mobile;

//       // Generate HMAC-SHA256 signature
//       const signature = crypto
//         .createHmac("sha256", key_secret) // Use key_secret as the secret key
//         .update(message) // Use the combined message
//         .digest("hex"); // Convert to lowercase hex

//       return signature;
//     }

//     const phone = isAlreadyProcessed?.shippingInfo?.phone;
//     console.log(phone);
//     const key_id = clientId;
//     const key_secret = apiSECRETkey;
//     const txncurr = "INR";
//     const amount = price.toFixed(2);
//     const name = currentUser.name;
//     const email = currentUser.email;
//     const mobile = phone;

//     const signature = getSignature(
//       key_id,
//       key_secret,
//       txncurr,
//       price.toFixed(2),
//       name,
//       email,
//       mobile
//     );

//     const data = {
//       amount: price.toFixed(2),
//       key_id: clientId,
//       key_secret: apiSECRETkey,
//       signature,
//       mobile: phone,
//       txnCurr: "INR",
//       email: currentUser.email,
//       name: currentUser.name,
//       udf1: orderId,
//       udf2: "Optional2",
//     };

//     // ______________PRACTICE CODE TO GENERATE BANK ENCRYPTION DATA _________
//     const bankData = {
//       amount: price.toFixed(2),
//       key_id: clientId,
//       key_secret: apiSECRETkey,
//       signature,
//       date: "January 04, 2024, 01:08 am",

//       mobile: phone,
//       txnCurr: "INR",
//       email: currentUser.email,
//       name: currentUser.name,
//       udf1: orderId,
//       description: "Transaction Successfull",
//       udf2: "Optional2",
//       status: "200",
//       transactionId: "PNPcYxJN6InaEXk8o7",
//       bankId: "123456",
//     };

//     const GEN_BANK_ENC = encrypt(bankData, salt, key);
//     console.log("GEN_BANK_ENC :::::::: ", GEN_BANK_ENC);
//     // ___________________________________________________________________

//     //__________ENCRYPT______________

//     console.log("data-object=>", data, "////");
//     function encrypt(data, salt, key) {
//       if (key && data && salt) {
//         const algorithm = "aes-256-cbc";

//         // IV (Initialization Vector) similar to your PHP array
//         const iv = Buffer.from([
//           0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
//         ]);

//         // Encoding salt and key to UTF-8 (not necessary in JS but keeping it for clarity)
//         const saltBuffer = Buffer.from(salt, "utf-8");
//         const keyBuffer = Buffer.from(key, "utf-8");

//         // Deriving the key using PBKDF2 with SHA1
//         const derivedKey = crypto.pbkdf2Sync(
//           keyBuffer,
//           saltBuffer,
//           65536,
//           32,
//           "sha1"
//         );

//         // Creating the cipher
//         const cipher = crypto.createCipheriv(algorithm, derivedKey, iv);
//         const stringData = JSON.stringify(data);
//         // Encrypting the data
//         let encrypted = cipher.update(stringData, "utf-8", "hex");
//         encrypted += cipher.final("hex");

//         return encrypted;
//       } else {
//         return "String to encrypt, Salt, and Key are required.";
//       }
//     }
//     const encryptedData = encrypt(data, salt, key);
//     async function sendRequest() {
//       try {
//         const { data } = await axios.post(
//           "https://pg.paynpro.com/payment/gateway/v1/live/intent/request",
//           {
//             key_id: process.env.payment_clientId,
//             data: encryptedData,
//           },
//           {
//             headers: {
//               "Content-Type": "application/json", // Ensure headers are set properly
//             },
//           }
//         );
//         return data;
//       } catch (error) {
//         console.error("Error:", error.message);
//       }
//     }
//     function decrypt(encryptedData, salt, key) {
//       if (key && encryptedData && salt) {
//         const algorithm = "aes-256-cbc";

//         // IV (Initialization Vector), same as the encryption function
//         const iv = Buffer.from([
//           0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
//         ]);

//         // Encoding salt and key to UTF-8 (for clarity)
//         const saltBuffer = Buffer.from(salt, "utf-8");
//         const keyBuffer = Buffer.from(key, "utf-8");

//         // Deriving the key using PBKDF2 with SHA1
//         const derivedKey = crypto.pbkdf2Sync(
//           keyBuffer,
//           saltBuffer,
//           65536,
//           32,
//           "sha1"
//         );

//         // Convert the encrypted hex data back to binary (Buffer)
//         const encryptedBuffer = Buffer.from(encryptedData, "hex");

//         // Creating the decipher
//         const decipher = crypto.createDecipheriv(algorithm, derivedKey, iv);

//         // Decrypting the data
//         let decrypted = decipher.update(encryptedBuffer, "binary", "utf-8");
//         decrypted += decipher.final("utf-8");

//         return decrypted;
//       } else {
//         return "Encrypted String, Salt, and Key are required.";
//       }
//     }
//     sendRequest();

//     //__________DECRYPT______________

//     const encryptedRESPONSE = await sendRequest();
//     console.log("encryptedData===>", encryptedData);
//     const decryptedRESPONSE = await decrypt(encryptedRESPONSE.data, salt, key);
//     const jsonData = JSON.parse(decryptedRESPONSE);

//     // console.log(jsonData);
//     async function runTaskForOrder(orderId) {
//       // console.log("timer played");
//       const updatedData = await authOrder.findOneAndUpdate(
//         { orderId },
//         { payment_status: "failed" },
//         { new: true }
//       );
//     }

//     const order = await authOrder.findOne({ orderId });

//     setTimeout(async () => {
//       console.log("timer attached");

//       const order = await authOrder.findOne({ orderId });

//       if (
//         order?.payment_status != "paid" &&
//         order?.payment_status != "failed"
//       ) {
//         runTaskForOrder(orderId);
//       }
//     }, 120000); // 2 minutes

//     responseReturn(res, 200, {
//       url: jsonData.upiIntent,
//       amount: jsonData.amount,
//     });
//   };

//   // _______________WEBHOOK Controller __________________
//   async take_payment_response(req, res, next) {
//     const apiSALTkey = process.env.payment_apiSALTkey;
//     const apiAESkey = process.env.payment_apiAESkey;
//     try {
//       const salt = apiSALTkey; // Salt Key
//       const key = apiAESkey; // Encryption Key

//       const { key_id, data } = req.body;

//       function decrypt(encryptedData, salt, key) {
//         if (key && encryptedData && salt) {
//           const algorithm = "aes-256-cbc";

//           // IV (Initialization Vector), same as the encryption function
//           const iv = Buffer.from([
//             0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
//           ]);

//           // Encoding salt and key to UTF-8 (for clarity)
//           const saltBuffer = Buffer.from(salt, "utf-8");
//           const keyBuffer = Buffer.from(key, "utf-8");

//           // Deriving the key using PBKDF2 with SHA1
//           const derivedKey = crypto.pbkdf2Sync(
//             keyBuffer,
//             saltBuffer,
//             65536,
//             32,
//             "sha1"
//           );

//           // Convert the encrypted hex data back to binary (Buffer)
//           const encryptedBuffer = Buffer.from(encryptedData, "hex");

//           // Creating the decipher
//           const decipher = crypto.createDecipheriv(algorithm, derivedKey, iv);

//           // Decrypting the data
//           let decrypted = decipher.update(encryptedBuffer, "binary", "utf-8");
//           decrypted += decipher.final("utf-8");

//           return decrypted;
//         } else {
//           return "Encrypted String, Salt, and Key are required.";
//         }
//       }

//       try {
//         const decryptedRESPONSE = decrypt(data, salt, key);

//         const jsonData = JSON.parse(decryptedRESPONSE);

//         console.log("response from the bank==========>>>> ", jsonData);

//         const { udf1, status, amount, transactionId, date } = jsonData; // Add `orderId` in webhook payload

//         if (status == 200) {
//           console.log("success.......");

//           const updateOrderConfirmation = await authOrder.findOneAndUpdate(
//             {
//               orderId: udf1,
//             },
//             { payment_status: "paid", transactionId, date },
//             { new: true }
//           );
//           // console.log("updateOrderConfirmation", updateOrderConfirmation);
//           const updateCustomerOrderConfirmation =
//             await customerOrder.findByIdAndUpdate(
//               udf1,

//               { payment_status: "paid", transactionId, date },
//               { new: true }
//             );

//           // __________________AFTER PAYMENT CONFIRMED DELETE THE ITEMS FROM CART ______
//           // for (let k = 0; k < cardId.length; k++) {
//           //   await cardModel.findByIdAndDelete(cardId[k]);
//           // }
//           const savedCustomerDetails = await authOrder.findOne({
//             orderId: udf1,
//           });
//           return responseReturn(res, 201, {
//             message: "Payment confirmed",
//             order: updateOrderConfirmation,
//             updatedCustomerDetails: savedCustomerDetails,
//           });
//         }

//         const updateOrderConfirmation = await authOrder.findOneAndUpdate(
//           { orderId: udf1 }, // Find the order by `orderId`
//           { payment_status: "failed" }, // Update payment status
//           { new: true }
//         );
//         await customerOrder.findByIdAndUpdate(
//           udf1,

//           { payment_status: "failed", transactionId, date },
//           { new: true }
//         );
//         responseReturn(res, 201, {
//           message: "Payment failed",
//           order: updateOrderConfirmation,
//         });
//       } catch (error) {
//         console.log("DECRYPTION ERROR", error.message);
//         responseReturn(res, 401, { message: "Wrong Credentials" });
//       }
//     } catch (error) {
//       responseReturn(res, 401, { message: "payment failed" });
//     }
//   }

// }

// module.exports = new paymentController();

const crypto = require("crypto");
const axios = require("axios");
const Payments = require("../../model/paymentmodel");
const authOrder = require("../models/authOrder");
const customerOrder = require("../models/customerOrder");

class PaymentController {
  /**
   * Initiate payment process based on selected payment method
   */
  initiatePayment = async (req, res, next) => {
    try {
      const { orderId, price, paymentMethod } = req.body;
      const { userId } = req.user;

      // Validate required fields
      if (!orderId || !price || !paymentMethod) {
        return responseReturn(res, 400, {
          message: "Missing required payment information",
        });
      }

      // Check if order exists and payment status
      const existingOrder = await Payments.findOne({ orderId });
      if (existingOrder) {
        return responseReturn(res, 404, {
          message: "This is Duplicate Order",
        });
      }

      if (
        existingOrder?.payment_status === "paid" ||
        existingOrder?.payment_status === "failed"
      ) {
        return responseReturn(res, 400, {
          message: `Payment already ${existingOrder.payment_status}`,
          url: null,
          amount: null,
        });
      }

      // Get phone from order
      const phone = existingOrder?.shippingInfo?.phone;
      if (!phone) {
        return responseReturn(res, 400, {
          message: "Missing customer phone information",
        });
      }

      // Create a payment record
      const newPayment = new Payments({
        key_id: process.env.payment_clientId,
        orderId,
        userId: currentUser._id,
        name: currentUser.name,
        email: currentUser.email,
        mobile: phone,
        amount: price,
        paymentMethod,
        order_creation_date: new Date().toISOString(),
      });

      await newPayment.save();

      // Route to appropriate payment method handler
      switch (paymentMethod) {
        case "upi":
          return this.processUpiPayment(req, res, existingOrder, newPayment);
        case "credit_card":
        case "debit_card":
          return this.processCardPayment(req, res, existingOrder, newPayment);
        case "net_banking":
          return this.processNetBankingPayment(
            req,
            res,
            existingOrder,
            newPayment
          );
        case "wallet":
          return this.processWalletPayment(req, res, existingOrder, newPayment);
        default:
          return responseReturn(res, 400, {
            message: "Invalid payment method selected",
          });
      }
    } catch (error) {
      console.error("Payment initiation error:", error);
      return responseReturn(res, 500, {
        message: "Failed to initiate payment",
        error: error.message,
      });
    }
  };

  /**
   * Process UPI payment
   */
  processUpiPayment = async (req, res, existingOrder, paymentRecord) => {
    const clientId = process.env.payment_clientId;
    const apiSECRETkey = process.env.payment_apiSECRETkey;
    const apiSALTkey = process.env.payment_apiSALTkey;
    const apiAESkey = process.env.payment_apiAESkey;
    const orderId = existingOrder.orderId;
    const currentUser = req.user;
    const phone = existingOrder?.shippingInfo?.phone;
    const price = paymentRecord.amount;

    try {
      // Generate payment signature
      const signature = this.generateSignature(
        clientId,
        apiSECRETkey,
        "INR",
        price.toFixed(2),
        currentUser.name,
        currentUser.email,
        phone
      );

      // Prepare data for encryption
      const data = {
        amount: price.toFixed(2),
        key_id: clientId,
        key_secret: apiSECRETkey,
        signature,
        mobile: phone,
        txnCurr: "INR",
        email: currentUser.email,
        name: currentUser.name,
        udf1: orderId,
        udf2: "UPI_PAYMENT",
        paymentMode: "UPI",
      };

      
      const encryptedData = this.encrypt(data, apiSALTkey, apiAESkey);

      // Send request to payment gateway
      const gatewayResponse = await this.sendRequestToGateway(
        clientId,
        encryptedData
      );

      if (!gatewayResponse || !gatewayResponse.data) {
        throw new Error("Failed to get response from payment gateway");
      }

      // Decrypt response
      const decryptedResponse = this.decrypt(
        gatewayResponse.data,
        apiSALTkey,
        apiAESkey
      );
      const jsonData = JSON.parse(decryptedResponse);

      // Set payment timeout handler
      this.setPaymentTimeoutHandler(orderId);

      // Update payment record with UPI details
      await Payments.findOneAndUpdate(
        { orderId },
        {
          "paymentDetails.upiId": jsonData.upiId || "",
          "paymentDetails.vpa": jsonData.vpa || "",
          "paymentDetails.gatewayName": "PAYNPRO",
        }
      );

      return responseReturn(res, 200, {
        url: jsonData.upiIntent,
        amount: jsonData.amount,
        paymentMethod: "upi",
      });
    } catch (error) {
      console.error("UPI payment error:", error);
      await Payments.findOneAndUpdate(
        { orderId },
        {
          status: "failed",
          errorMessage: error.message,
        }
      );
      return responseReturn(res, 500, {
        message: "Failed to process UPI payment",
        error: error.message,
      });
    }
  };

  /**
   * Process Card payment (Credit/Debit)
   */
  processCardPayment = async (req, res, existingOrder, paymentRecord) => {
    const clientId = process.env.payment_clientId;
    const apiSECRETkey = process.env.payment_apiSECRETkey;
    const apiSALTkey = process.env.payment_apiSALTkey;
    const apiAESkey = process.env.payment_apiAESkey;
    const orderId = existingOrder.orderId;
    const currentUser = req.user;
    const phone = existingOrder?.shippingInfo?.phone;
    const price = paymentRecord.amount;
    const { cardType } = req.body;

    try {
      // Generate payment signature
      const signature = this.generateSignature(
        clientId,
        apiSECRETkey,
        "INR",
        price.toFixed(2),
        currentUser.name,
        currentUser.email,
        phone
      );

      // Prepare data for encryption - include card payment specific fields
      const data = {
        amount: price.toFixed(2),
        key_id: clientId,
        key_secret: apiSECRETkey,
        signature,
        mobile: phone,
        txnCurr: "INR",
        email: currentUser.email,
        name: currentUser.name,
        udf1: orderId,
        udf2:
          paymentRecord.paymentMethod === "credit_card"
            ? "CREDIT_CARD"
            : "DEBIT_CARD",
        paymentMode: "CARD", // Specify CARD payment mode
        cardType: cardType || "any", // Visa, Mastercard, etc.
      };

      // Encrypt data
      const encryptedData = this.encrypt(data, apiSALTkey, apiAESkey);

      // Send request to payment gateway
      const gatewayResponse = await this.sendRequestToGateway(
        clientId,
        encryptedData
      );

      if (!gatewayResponse || !gatewayResponse.data) {
        throw new Error("Failed to get response from payment gateway");
      }

      // Decrypt response
      const decryptedResponse = this.decrypt(
        gatewayResponse.data,
        apiSALTkey,
        apiAESkey
      );
      const jsonData = JSON.parse(decryptedResponse);

      // Set payment timeout handler
      this.setPaymentTimeoutHandler(orderId);

      // Update payment record with card details
      await Payments.findOneAndUpdate(
        { orderId },
        {
          "paymentDetails.cardType": cardType || "other",
          "paymentDetails.gatewayName": "PAYNPRO",
        }
      );

      return responseReturn(res, 200, {
        url: jsonData.checkoutUrl || jsonData.redirectUrl, // Card payment typically redirects to a checkout page
        amount: jsonData.amount,
        paymentMethod: paymentRecord.paymentMethod,
      });
    } catch (error) {
      console.error("Card payment error:", error);
      await Payments.findOneAndUpdate(
        { orderId },
        {
          status: "failed",
          errorMessage: error.message,
        }
      );
      return responseReturn(res, 500, {
        message: "Failed to process card payment",
        error: error.message,
      });
    }
  };

  /**
   * Process Net Banking payment
   */
  processNetBankingPayment = async (req, res, existingOrder, paymentRecord) => {
    const { bankCode } = req.body;

    if (!bankCode) {
      return responseReturn(res, 400, {
        message: "Bank code is required for net banking payment",
      });
    }

    // Implementation similar to card payment with bank-specific parameters
    // For brevity, detailed implementation is omitted as it follows a similar pattern

    // Would follow similar pattern to card payments but with bank-specific parameters
    return responseReturn(res, 200, {
      message: "Net banking payment method implementation pending",
      paymentMethod: "net_banking",
    });
  };

  /**
   * Process Wallet payment
   */
  processWalletPayment = async (req, res, existingOrder, paymentRecord) => {
    const { walletType } = req.body;

    if (!walletType) {
      return responseReturn(res, 400, {
        message: "Wallet type is required for wallet payment",
      });
    }

    return responseReturn(res, 200, {
      message: "Wallet payment method implementation pending",
      paymentMethod: "wallet",
    });
  };

  /**
   * Set timeout handler for payment
   */
  setPaymentTimeoutHandler = (orderId) => {
    // Set timeout to mark payment as failed if not completed within time limit
    setTimeout(async () => {
      console.log(`Payment timeout check for order: ${orderId}`);

      const order = await authOrder.findOne({ orderId });

      if (
        order?.payment_status !== "paid" &&
        order?.payment_status !== "failed"
      ) {
        await authOrder.findOneAndUpdate(
          { orderId },
          { payment_status: "failed" },
          { new: true }
        );

        await Payments.findOneAndUpdate(
          { orderId },
          { status: "failed", errorMessage: "Payment timeout" }
        );
      }
    }, 120000); // 2 minutes timeout
  };

  /**
   * Webhook to handle payment response from gateway
   */
  handlePaymentWebhook = async (req, res) => {
    const apiSALTkey = process.env.payment_apiSALTkey;
    const apiAESkey = process.env.payment_apiAESkey;

    try {
      const { key_id, data } = req.body;

      if (!key_id || !data) {
        return responseReturn(res, 400, { message: "Invalid webhook data" });
      }

      // Decrypt webhook data
      try {
        const decryptedResponse = this.decrypt(data, apiSALTkey, apiAESkey);
        const jsonData = JSON.parse(decryptedResponse);

        console.log(
          "Payment gateway webhook response:",
          JSON.stringify(jsonData)
        );

        const {
          udf1: orderId,
          status,
          amount,
          transactionId,
          date,
          paymentMode,
          cardType,
          cardLastFour,
          upiId,
          vpa,
          errorCode,
          errorMessage,
        } = jsonData;

        // Find the payment record
        const paymentRecord = await Payments.findOne({ orderId });

        if (!paymentRecord) {
          console.error(`Payment record not found for orderId: ${orderId}`);
          return responseReturn(res, 404, {
            message: "Payment record not found",
          });
        }

        // Update payment details based on method
        let paymentDetailsUpdate = {
          transactionId,
          transaction_time: date ? new Date(date) : new Date(),
          status: status == 200 ? "paid" : "failed",
          errorCode: errorCode || null,
          errorMessage: errorMessage || null,
        };

        // Update method-specific details
        if (paymentMode === "CARD" && cardType) {
          paymentDetailsUpdate["paymentDetails.cardType"] = cardType;
          paymentDetailsUpdate["paymentDetails.cardLastFour"] = cardLastFour;
        } else if (paymentMode === "UPI") {
          paymentDetailsUpdate["paymentDetails.upiId"] = upiId;
          paymentDetailsUpdate["paymentDetails.vpa"] = vpa;
        }

        // Update payment record
        await Payments.findOneAndUpdate({ orderId }, paymentDetailsUpdate, {
          new: true,
        });

        // If payment was successful
        if (status == 200) {
          console.log(`Payment successful for order: ${orderId}`);

          // Update order status
          const updateOrderConfirmation = await authOrder.findOneAndUpdate(
            { orderId },
            { payment_status: "paid", transactionId, date },
            { new: true }
          );

          // Update customer order if exists
          await customerOrder.findByIdAndUpdate(
            orderId,
            { payment_status: "paid", transactionId, date },
            { new: true }
          );

          return responseReturn(res, 200, {
            message: "Payment confirmed",
            order: updateOrderConfirmation,
          });
        } else {
          // Payment failed
          console.log(`Payment failed for order: ${orderId}`);

          // Update order status
          const updateOrderConfirmation = await authOrder.findOneAndUpdate(
            { orderId },
            { payment_status: "failed" },
            { new: true }
          );

          // Update customer order if exists
          await customerOrder.findByIdAndUpdate(
            orderId,
            { payment_status: "failed", transactionId, date },
            { new: true }
          );

          return responseReturn(res, 200, {
            message: "Payment failed",
            order: updateOrderConfirmation,
          });
        }
      } catch (decryptError) {
        console.error("Webhook decryption error:", decryptError);
        return responseReturn(res, 400, {
          message: "Failed to decrypt webhook data",
          error: decryptError.message,
        });
      }
    } catch (error) {
      console.error("Payment webhook error:", error);
      return responseReturn(res, 500, {
        message: "Payment webhook processing failed",
        error: error.message,
      });
    }
  };

  /**
   * Check payment status
   */
  checkPaymentStatus = async (req, res) => {
    try {
      const { orderId } = req.params;

      if (!orderId) {
        return responseReturn(res, 400, { message: "Order ID is required" });
      }

      // Find payment record
      const paymentRecord = await Payments.findOne({ orderId });

      if (!paymentRecord) {
        return responseReturn(res, 404, {
          message: "Payment record not found",
        });
      }

      // Find order record
      const orderRecord = await authOrder.findOne({ orderId });

      if (!orderRecord) {
        return responseReturn(res, 404, { message: "Order record not found" });
      }

      return responseReturn(res, 200, {
        paymentStatus: paymentRecord.status,
        orderStatus: orderRecord.payment_status,
        paymentMethod: paymentRecord.paymentMethod,
        amount: paymentRecord.amount,
        transactionId: paymentRecord.transactionId || null,
        transaction_time: paymentRecord.transaction_time || null,
      });
    } catch (error) {
      console.error("Payment status check error:", error);
      return responseReturn(res, 500, {
        message: "Failed to check payment status",
        error: error.message,
      });
    }
  };

  /**
   * Generate payment signature
   */
  generateSignature = (
    key_id,
    key_secret,
    txncurr,
    amount,
    name,
    email,
    mobile
  ) => {
    // Combine all the data into the message
    const message =
      key_id + key_secret + txncurr + amount + name + email + mobile;

    // Generate HMAC-SHA256 signature
    const signature = crypto
      .createHmac("sha256", key_secret)
      .update(message)
      .digest("hex");

    return signature;
  };

  /**
   * Encrypt data for payment gateway
   */
  encrypt = (data, salt, key) => {
    if (key && data && salt) {
      const algorithm = "aes-256-cbc";

      // IV (Initialization Vector)
      const iv = Buffer.from([
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
      ]);

      // Encoding salt and key to UTF-8
      const saltBuffer = Buffer.from(salt, "utf-8");
      const keyBuffer = Buffer.from(key, "utf-8");

      // Deriving the key using PBKDF2 with SHA1
      const derivedKey = crypto.pbkdf2Sync(
        keyBuffer,
        saltBuffer,
        65536,
        32,
        "sha1"
      );

      // Creating the cipher
      const cipher = crypto.createCipheriv(algorithm, derivedKey, iv);
      const stringData = JSON.stringify(data);

      // Encrypting the data
      let encrypted = cipher.update(stringData, "utf-8", "hex");
      encrypted += cipher.final("hex");

      return encrypted;
    } else {
      throw new Error("String to encrypt, Salt, and Key are required.");
    }
  };

  /**
   * Decrypt data from payment gateway
   */
  decrypt = (encryptedData, salt, key) => {
    if (key && encryptedData && salt) {
      const algorithm = "aes-256-cbc";

      // IV (Initialization Vector)
      const iv = Buffer.from([
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
      ]);

      // Encoding salt and key to UTF-8
      const saltBuffer = Buffer.from(salt, "utf-8");
      const keyBuffer = Buffer.from(key, "utf-8");

      // Deriving the key using PBKDF2 with SHA1
      const derivedKey = crypto.pbkdf2Sync(
        keyBuffer,
        saltBuffer,
        65536,
        32,
        "sha1"
      );

      // Convert the encrypted hex data back to binary (Buffer)
      const encryptedBuffer = Buffer.from(encryptedData, "hex");

      // Creating the decipher
      const decipher = crypto.createDecipheriv(algorithm, derivedKey, iv);

      // Decrypting the data
      let decrypted = decipher.update(encryptedBuffer, "binary", "utf-8");
      decrypted += decipher.final("utf-8");

      return decrypted;
    } else {
      throw new Error("Encrypted String, Salt, and Key are required.");
    }
  };

  /**
   * Send request to payment gateway
   */
  sendRequestToGateway = async (key_id, encryptedData) => {
    try {
      const { data } = await axios.post(
        "https://pg.paynpro.com/payment/gateway/v1/live/intent/request",
        {
          key_id,
          data: encryptedData,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      return data;
    } catch (error) {
      console.error("Payment gateway request error:", error.message);
      throw new Error(`Payment gateway error: ${error.message}`);
    }
  };
}

// Export the controller
module.exports = new PaymentController();
