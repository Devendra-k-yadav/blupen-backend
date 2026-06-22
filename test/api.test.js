const chai = require('chai');
const chaiHttp = require('chai-http');
const app = require('../index'); 
const OtpMobile = require('../src/model/otpMobilmodel');
const { expect } = chai;

chai.use(chaiHttp);

describe('OTP Authentication Flow', () => {
  const testUser = {
    mobileNumber: '9876543210',
    userName: 'testuser',
    otp: '123456'
  };

  // Clean up database before and after tests
//   before(async () => {
//     await OtpMobile.deleteMany({});
//   });

//   after(async () => {
//     await OtpMobile.deleteMany({});
//   });

  describe('OTP Send and Verification', () => {
    it('should successfully send OTP to user', async () => {
      const res = await chai.request(app)
        .post('/auth/sign-in')
        .send({
          mobileNumber: testUser.mobileNumber,
          userName: testUser.userName
        });

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('status', 200);
      expect(res.body.data).to.have.property('mobileNumber', testUser.mobileNumber);
      
      // Verify OTP record in database
      const otpRecord = await OtpMobile.findOne({ mobileNumber: testUser.mobileNumber });
      expect(otpRecord).to.exist;
      expect(otpRecord.otpCode).to.be.a('number');
    });

    it('should successfully verify valid OTP', async () => {
      // First generate a valid OTP
      await chai.request(app)
        .post('/auth/sign-in')
        .send({
          mobileNumber: testUser.mobileNumber,
          userName: testUser.userName
        });

      const otpRecord = await OtpMobile.findOne({ mobileNumber: testUser.mobileNumber });
      
      const res = await chai.request(app)
        .post('/auth/verify-otp')
        .send({
          mobileNumber: testUser.mobileNumber,
          otp: otpRecord.otpCode,
          otpType: 'login'
        });

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('token');
      expect(res).to.have.cookie('jwt');
      expect(res).to.have.cookie('mobileNumber');
      expect(res.body.data).to.have.property('verified', true);
    });

    it('should reject invalid OTP', async () => {
      await chai.request(app)
        .post('/auth/sign-in')
        .send({
          mobileNumber: testUser.mobileNumber,
          userName: testUser.userName
        });

      const res = await chai.request(app)
        .post('/auth/verify-otp')
        .send({
          mobileNumber: testUser.mobileNumber,
          otp: '000000', // Invalid OTP
          otpType: 'login'
        });

      expect(res).to.have.status(400);
      expect(res.body).to.have.property('message', 'Please Enter Valid Otp');
    });
  });

  describe('OTP Validation Rules', () => {
    it('should reject request without mobile number', async () => {
      const res = await chai.request(app)
        .post('/auth/sign-in')
        .send({ userName: testUser.userName });

      expect(res).to.have.status(400);
      expect(res.body).to.have.property('message').that.includes('mobile Number');
    });

    it('should reject invalid mobile number format', async () => {
      const res = await chai.request(app)
        .post('/auth/sign-in')
        .send({
          mobileNumber: '123', // Invalid format
          userName: testUser.userName
        });

      expect(res).to.have.status(400);
      expect(res.body).to.have.property('message').that.includes('10 characters');
    });

    it('should reject verification with expired OTP', async () => {
      // Create an expired OTP record
      const expiredOtp = new OtpMobile({
        mobileNumber: testUser.mobileNumber,
        otpCode: 123456,
        expireIn: Date.now() - 10000, // Expired 10 seconds ago
        verified: false,
        userName: testUser.userName
      });
      await expiredOtp.save();

      const res = await chai.request(app)
        .post('/auth/verify-otp')
        .send({
          mobileNumber: testUser.mobileNumber,
          otp: 123456,
          otpType: 'login'
        });

      expect(res).to.have.status(400);
      expect(res.body).to.have.property('message').that.includes('Valid Otp');
    });
  });
});