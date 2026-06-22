const express = require("express");

const router = express.Router();
const {authMiddleware} = require("../middlewares/authMiddleware");
const userEnquiryForms = require("../controller/userEnquiryFormController");
const { userEnqueryValidation } = require("../validators/userEnqueryValidation");

router
  .route("/")
  .post(userEnqueryValidation, userEnquiryForms.createEnquiryForm)
  .get(authMiddleware,userEnquiryForms.getEnquiryForms);

module.exports = router;
