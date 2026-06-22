// const mongoose = require('mongoose');
// const { faker } = require('@faker-js/faker');
// const Payments = require('../../model/paymentmodel');
// const Application = require('../../model/applicationSchema');
// const Student = require('../../model/profileinfo');
// const University = require('../../model/University');
// const Auth = require('../../model/auth');

// // Function to generate a random transaction ID similar to the PayNPro format (PNPxxx)
// function generateTransactionId() {
//   const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
//   let transactionId = 'PNP';
//   for (let i = 0; i < 14; i++) {
//     transactionId += chars.charAt(Math.floor(Math.random() * chars.length));
//   }
//   return transactionId;
// }

// // Function to generate a random order ID similar to the PayNPro format (OIDxxx)
// function generateOrderId() {
//   const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
//   let orderId = 'OID';
//   for (let i = 0; i < 14; i++) {
//     orderId += chars.charAt(Math.floor(Math.random() * chars.length));
//   }
//   return orderId;
// }

// // Function to generate a random UTR (Unique Transaction Reference)
// function generateUTR() {
//   return faker.finance.accountNumber(18);
// }

// // Function to generate a random bank ID similar to the PayNPro format
// function generateBankId() {
//   return faker.finance.accountNumber(11);
// }

// // Function to seed the Payments collection
// async function seedPayments() {
//   try {
//     // First, get actual student IDs from the database
//     const students = await Student.find({}, '_id name email mobileNumber').limit(100);
//     if (students.length === 0) {
//       console.log('No students found in the database. Using fake student IDs.');
//     }
    
//     // Get actual application IDs from the database
//     const applications = await Application.find({}, '_id').limit(100);
//     if (applications.length === 0) {
//       console.log('No applications found in the database. Using fake application IDs.');
//     }
    
//     // Get college/university IDs from the database
//     const colleges = await University.find({}, '_id').limit(100);
//     if (colleges.length === 0) {
//       console.log('No colleges found in the database. Using fake college IDs.');
//     }
    
//     // Get admin IDs from the database
//     const admins = await Auth.find({}, '_id').limit(20);
//     if (admins.length === 0) {
//       console.log('No admins found in the database. Using fake admin IDs.');
//     }

//     // Clear existing payments
//     await Payments.deleteMany({});
//     console.log('Cleared existing payments');

//     const paymentMethods = ['upi', 'credit_card', 'debit_card', 'net_banking', 'wallet'];
//     const statuses = ['pending', 'paid', 'failed', 'refunded', 'cancelled'];
//     const cardTypes = ['visa', 'mastercard', 'rupay', 'amex', 'other', null];
    
//     // PayNPro key ID from documentation
//     const keyId = "16027sPpTJF9UrYW";
    
//     const paymentData = [];

//     // Calculate the number of records to generate (based on available data)
//     const numRecords = Math.min(50, Math.max(1, students.length));
    
//     // Generate payment records
//     for (let i = 0; i < numRecords; i++) {
//       // Get student info - either from DB or generate fake
//       const student = students.length > 0 
//         ? students[i % students.length] 
//         : { _id: new mongoose.Types.ObjectId(), name: faker.person.fullName(), email: faker.internet.email(), mobileNumber: faker.phone.number('9#########') };
      
//       // Get application ID - either from DB or generate fake
//       const application = applications.length > 0 
//         ? applications[i % applications.length]._id 
//         : new mongoose.Types.ObjectId();
      
//       // Get college ID - either from DB or generate fake  
//       const college = colleges.length > 0 
//         ? colleges[i % colleges.length]._id 
//         : new mongoose.Types.ObjectId();
      
//       // Get admin ID - either from DB or generate fake
//       const admin = admins.length > 0 
//         ? admins[i % admins.length]._id 
//         : new mongoose.Types.ObjectId();
      
//       const paymentMethod = faker.helpers.arrayElement(paymentMethods);
//       const status = faker.helpers.arrayElement(statuses);
//       const cardType = paymentMethod.includes('card') 
//         ? faker.helpers.arrayElement(cardTypes.filter(type => type !== null)) 
//         : null;
      
//       const transactionTime = faker.date.past();
//       const orderCreationDate = new Date(
//         transactionTime.getTime() - faker.number.int({ min: 3600000, max: 86400000 })
//       );

//       const paymentDetails = {};
      
//       if (paymentMethod === 'upi') {
//         paymentDetails.upiId = `${faker.word.sample().toLowerCase()}@${faker.helpers.arrayElement(['upi', 'ybl', 'okaxis', 'paytm', 'gpay'])}`;
//         paymentDetails.vpa = paymentDetails.upiId;
//         paymentDetails.gatewayName = faker.helpers.arrayElement(['PayNPro UPI', 'GPay', 'PhonePe', 'Paytm']);
//       } else if (paymentMethod.includes('card')) {
//         paymentDetails.cardType = cardType;
//         paymentDetails.cardLastFour = faker.finance.creditCardNumber('').slice(-4);
//         paymentDetails.gatewayName = faker.helpers.arrayElement(['PayNPro Gateway', 'RazorPay', 'PayU']);
//       } else if (paymentMethod === 'net_banking') {
//         paymentDetails.gatewayName = faker.helpers.arrayElement(['HDFC', 'SBI', 'ICICI', 'Axis']);
//       } else if (paymentMethod === 'wallet') {
//         paymentDetails.gatewayName = faker.helpers.arrayElement(['PayTM', 'PhonePe', 'Amazon Pay', 'Mobikwik']);
//       }

//       // Create a unique application ID string (different from the ObjectId)
//       const applicationIdString = `APP-${faker.string.alphanumeric(8).toUpperCase()}`;

//       const payment = {
//         key_id: keyId,
//         orderId: generateOrderId(),
//         studentId: student._id,
//         applicationId: application, // MongoDB ObjectId reference
//         collegeId: college,
//         adminId: admin,
//         name: student.name || faker.person.fullName(),
//         email: student.email || faker.internet.email(),
//         mobile: student.mobileNumber || faker.phone.number('9#########'),
//         applicationId: applicationIdString, // String representation
//         amount: faker.number.int({ min: 100, max: 10000 }),
//         currency: 'INR',
//         paymentMethod: paymentMethod,
//         paymentDetails: paymentDetails,
//         transactionId: status !== 'pending' ? generateTransactionId() : null,
//         referenceId: status === 'paid' ? faker.string.alphanumeric(12) : null,
//         utr: status === 'paid' ? generateUTR() : null,
//         order_creation_date: orderCreationDate,
//         transaction_time: status !== 'pending' ? transactionTime : null,
//         status: status,
//         errorCode: status === 'failed' ? faker.helpers.arrayElement(['301', '302', '303', '304', '305', '306', '307', '308', '309', '310', '311', '312', '313']) : null,
//         errorMessage: status === 'failed' ? faker.helpers.arrayElement([
//           'Signature Mismatch', 
//           'Invalid Key Id', 
//           'Invalid Encrypted Data', 
//           'Name is Invalid/Empty', 
//           'Email is Invalid/Empty',
//           'Mobile Number is Invalid/Empty',
//           'Amount is Invalid/Empty',
//           'Currency Type is Invalid/Empty'
//         ]) : null,
//         metadata: {
//           ipAddress: faker.internet.ip(),
//           userAgent: faker.internet.userAgent(),
//           deviceType: faker.helpers.arrayElement(['mobile', 'desktop', 'tablet']),
//           bankId: status === 'paid' ? generateBankId() : null,
//           paymentGateway: 'PayNPro'
//         }
//       };

//       paymentData.push(payment);
//     }

//     // Insert all the payment records
//     if (paymentData.length > 0) {
//       await Payments.insertMany(paymentData);
//       console.log(`Successfully inserted ${paymentData.length} payment records`);
//     } else {
//       console.log('No payment records were generated');
//     }
    
//     return { success: true, count: paymentData.length };
//   } catch (error) {
//     console.error('Error seeding payments:', error);
//     return { success: false, error: error.message };
//   }
// }

// // module.exports = {
// //   seedPayments
// // };

// // seedPayments()

const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');
const Payments = require('../../model/paymentmodel');
const Application = require('../../model/applicationSchema');
const Student = require('../../model/profileinfo');
const University = require('../../model/University');
const Auth = require('../../model/auth');
const crypto = require('crypto');

// Function to generate a random transaction ID similar to the PayNPro format (PNPxxx)
function generateTransactionId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let transactionId = 'PNP';
  for (let i = 0; i < 14; i++) {
    transactionId += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return transactionId;
}

// Function to generate a random order ID similar to the PayNPro format (OIDxxx)
function generateOrderId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let orderId = 'OID';
  for (let i = 0; i < 14; i++) {
    orderId += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return orderId;
}

// Function to generate a random UTR (Unique Transaction Reference)
function generateUTR() {
  return faker.finance.accountNumber(18);
}

// Function to generate a random bank ID similar to the PayNPro format
function generateBankId() {
  return faker.finance.accountNumber(11);
}

// Function to generate a signature based on the PayNPro documentation
function generateSignature(status, orderId, transactionId, bankId, description, key_secret) {
  const values = `${status}${orderId}${transactionId}${bankId}${description}`;
  return crypto.createHmac('sha256', key_secret).update(values).digest('hex');
}

// Function to generate a description based on status
function generateDescription(status) {
  const descriptions = {
    pending: 'Transaction is pending',
    paid: 'Transaction Successful',
    failed: 'Transaction Failed',
    refunded: 'Transaction Refunded',
    cancelled: 'Transaction Cancelled by User'
  };
  
  return descriptions[status] || 'Unknown Status';
}

// Function to seed the Payments collection
async function seedPayments() {
  try {
    // First, get actual student IDs from the database
    const students = await Student.find({}, '_id name email mobileNumber').limit(100);
    if (students.length === 0) {
      console.log('No students found in the database. Using fake student IDs.');
    }
    
    // Get actual application IDs from the database
    const applications = await Application.find({}, '_id').limit(100);
    if (applications.length === 0) {
      console.log('No applications found in the database. Using fake application IDs.');
    }
    
    // Get college/university IDs from the database
    const colleges = await University.find({}, '_id').limit(100);
    if (colleges.length === 0) {
      console.log('No colleges found in the database. Using fake college IDs.');
    }
    
    // Get admin IDs from the database
    const admins = await Auth.find({}, '_id').limit(20);
    if (admins.length === 0) {
      console.log('No admins found in the database. Using fake admin IDs.');
    }

    // Clear existing payments
    // await Payments.deleteMany({});
    // console.log('Cleared existing payments');

    const paymentMethods = ['upi', 'credit_card', 'debit_card', 'net_banking', 'wallet'];
    const statuses = ['pending', 'paid', 'failed', 'refunded', 'cancelled'];
    const cardTypes = ['visa', 'mastercard', 'rupay', 'amex', 'other', null];
    const paymentTypes = ['fee', 'scholarship', 'donation', 'other'];
    
    // PayNPro key ID and secret from documentation
    const keyId = "16027sPpTJF9UrYW";
    const keySecret = "SfOaB4k6ELvL9pze";
    
    const paymentData = [];

    // Calculate the number of records to generate (based on available data)
    const numRecords = Math.min(50, Math.max(1, students.length));
    
    // Generate payment records
    for (let i = 0; i < numRecords; i++) {
      // Get student info - either from DB or generate fake
      const student = students.length > 0 
        ? students[i % students.length] 
        : { _id: new mongoose.Types.ObjectId(), name: faker.person.fullName(), email: faker.internet.email(), mobileNumber: faker.phone.number('9#########') };
      
      // Get application ID - either from DB or generate fake
      const application = applications.length > 0 
        ? applications[i % applications.length]._id 
        : new mongoose.Types.ObjectId();
      
      // Get college ID - either from DB or generate fake  
      const college = colleges.length > 0 
        ? colleges[i % colleges.length]._id 
        : new mongoose.Types.ObjectId();
      
      // Get admin ID - either from DB or generate fake
      const admin = admins.length > 0 
        ? admins[i % admins.length]._id 
        : new mongoose.Types.ObjectId();
      
      const paymentMethod = faker.helpers.arrayElement(paymentMethods);
      const status = faker.helpers.arrayElement(statuses);
      const paymentType = "scholarship";
      const cardType = paymentMethod.includes('card') 
        ? faker.helpers.arrayElement(cardTypes.filter(type => type !== null)) 
        : null;
      
      const transactionTime = faker.date.past();
      const orderCreationDate = new Date(
        transactionTime.getTime() - faker.number.int({ min: 3600000, max: 86400000 })
      );

      const paymentDetails = {};
      
      if (paymentMethod === 'upi') {
        paymentDetails.upiId = `${faker.word.sample().toLowerCase()}@${faker.helpers.arrayElement(['upi', 'ybl', 'okaxis', 'paytm', 'gpay'])}`;
        paymentDetails.vpa = paymentDetails.upiId;
        paymentDetails.gatewayName = faker.helpers.arrayElement(['PayNPro UPI', 'GPay', 'PhonePe', 'Paytm']);
      } else if (paymentMethod.includes('card')) {
        paymentDetails.cardType = cardType;
        paymentDetails.cardLastFour = faker.finance.creditCardNumber('').slice(-4);
        paymentDetails.gatewayName = faker.helpers.arrayElement(['PayNPro Gateway', 'RazorPay', 'PayU']);
      } else if (paymentMethod === 'net_banking') {
        paymentDetails.gatewayName = faker.helpers.arrayElement(['HDFC', 'SBI', 'ICICI', 'Axis']);
      } else if (paymentMethod === 'wallet') {
        paymentDetails.gatewayName = faker.helpers.arrayElement(['PayTM', 'PhonePe', 'Amazon Pay', 'Mobikwik']);
      }

      // Create a unique application ID string (different from the ObjectId)
      const applicationIdString = `APP-${faker.string.alphanumeric(8).toUpperCase()}`;
      
      // Generate orderId and transactionId
      const orderId = generateOrderId();
      const transactionId = status !== 'pending' ? generateTransactionId() : null;
      
      // Generate bankId
      const bankId = status === 'paid' ? generateBankId() : null;
      
      // Generate description
      const description = generateDescription(status);
      
      // Generate signature
      const signature = generateSignature(
        status, 
        orderId,
        transactionId || '',
        bankId || '',
        description,
        keySecret
      );

      const payment = {
        key_id: keyId,
        key_secret: keySecret,
        orderId: orderId,
        studentId: student._id,
        applicationId: application, // MongoDB ObjectId reference
        collegeId: "678d311c4864188402a60a80",
        adminId: admin,
        name: student.name || faker.person.fullName(),
        email: student.email || faker.internet.email(),
        mobile: student.mobileNumber || faker.phone.number('9#########'),
        applicationId: applicationIdString, // String representation
        amount: faker.number.int({ min: 100, max: 10000 }),
        txnCurr: 'INR',
        paymentMethod: paymentMethod,
        paymentType: paymentType,
        paymentDetails: paymentDetails,
        transactionId: transactionId,
        referenceId: status === 'paid' ? faker.string.alphanumeric(12) : null,
        utr: status === 'paid' ? generateUTR() : null,
        order_creation_date: orderCreationDate,
        transaction_time: status !== 'pending' ? transactionTime : null,
        status: status,
        bankId: bankId,
        description: description,
        signature: signature,
        udf1: faker.helpers.arrayElement(['Department Fee', 'Application Fee', 'Tuition Fee', null]),
        udf2: faker.helpers.arrayElement(['Semester 1', 'Semester 2', 'Annual Fee', null]),
        upiIntent: paymentMethod === 'upi' ? `upi://pay?pa=${paymentDetails.upiId}&pn=Student Payment&mc=6012&tn=Fee Payment&am=${faker.number.int({ min: 100, max: 10000 })}.00&cu=INR` : null,
        errorCode: status === 'failed' ? faker.helpers.arrayElement(['301', '302', '303', '304', '305', '306', '307', '308', '309', '310', '311', '312', '313']) : null,
        errorMessage: status === 'failed' ? faker.helpers.arrayElement([
          'Signature Mismatch', 
          'Invalid Key Id', 
          'Invalid Encrypted Data', 
          'Name is Invalid/Empty', 
          'Email is Invalid/Empty',
          'Mobile Number is Invalid/Empty',
          'Amount is Invalid/Empty',
          'Currency Type is Invalid/Empty'
        ]) : null,
        metadata: {
          ipAddress: faker.internet.ip(),
          userAgent: faker.internet.userAgent(),
          deviceType: faker.helpers.arrayElement(['mobile', 'desktop', 'tablet']),
          bankId: status === 'paid' ? generateBankId() : null,
          paymentGateway: 'PayNPro'
        }
      };

      paymentData.push(payment);
    }

    // Insert all the payment records
    if (paymentData.length > 0) {
      await Payments.insertMany(paymentData);
      console.log(`Successfully inserted ${paymentData.length} payment records`);
    } else {
      console.log('No payment records were generated');
    }
    
    return { success: true, count: paymentData.length };
  } catch (error) {
    console.error('Error seeding payments:', error);
    return { success: false, error: error.message };
  }
}

// seedPayments()