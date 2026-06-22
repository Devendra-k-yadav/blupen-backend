// Example usage in your controller
const Auth = require("../../model/auth");
const Faq = require("../../model/faqs");
const { errorHandler, successHandler } = require("../../utils/utils");

const updateSettings = async (req, res, next) => {
  try {
    const { userId, role } = req.user;

    // Only superadmin allowed
    if (role !== "superadmin") {
      return errorHandler(
        res,
        "You are not authorized to update the system settings"
      );
    }

    const allowedFields = [
      "maintenanceMode",
      "termsAndConditions",
      "privacyPolicies",
      "supportEmail",
      "customerCarePhoneNumber",
    ];

    const requestFields = Object.keys(req.body);

    // Check for invalid fields
    const invalidFields = requestFields.filter(
      (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      return errorHandler(
        res,
        `Invalid field(s) in request body: ${invalidFields.join(", ")}`
      );
    }

    const updates = {};
    for (const field of allowedFields) {
      if (field in req.body) {
        updates[field] = req.body[field];
      }
    }

    const superadminDoc = await Auth.findOne({ role: "superadmin" });

    if (!superadminDoc) {
      return errorHandler(res, "System settings document not found");
    }

    const updatedSettings = await Auth.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true }
    );

    const responsedata = {
      maintenanceMode: updatedSettings?.maintenanceMode ?? "",
      termsAndConditions: updatedSettings?.termsAndConditions ?? "",
      privacyPolicies: updatedSettings?.privacyPolicies ?? "",
      supportEmail: updatedSettings?.supportEmail ?? "",
      customerCarePhoneNumber: updatedSettings?.customerCarePhoneNumber ?? "",
    };

    return successHandler(res, responsedata, "Message Updated Successfully");
  } catch (error) {
    return next(error);
  }
};

const getSystemSettings = async (req, res, next) => {
  try {
    const { userId } = req.user;

    const systemSettings = await Auth.findOne({ role: "superadmin" }).select(
      "maintenanceMode termsAndConditions privacyPolicies supportEmail customerCarePhoneNumber"
    );

    const responsedata = {
      maintenanceMode: systemSettings?.maintenanceMode ?? "",
      termsAndConditions: systemSettings?.termsAndConditions ?? "",
      privacyPolicies: systemSettings?.privacyPolicies ?? "",
      supportEmail: systemSettings?.supportEmail ?? "",
      customerCarePhoneNumber: systemSettings?.customerCarePhoneNumber ?? "",
    };

    if (!systemSettings) {
      return errorHandler(res, "System settings not found");
    }

    // Return the settings
    return successHandler(res, responsedata);
  } catch (error) {
    return next(error);
  }
};

// Create a new FAQ
const createFaq = async (req, res, next) => {
  try {
    const { question, answer } = req.body;

    if (!question || !answer) {
      return res
        .status(400)
        .json({ message: "Question and answer are required." });
    }

    const newFaq = new Faq({ question, answer });
    await newFaq.save();

    return successHandler(res, newFaq, "FAQ created successfully", 201);
  } catch (error) {
    next(error);
  }
};

// Get all FAQs
const getAllFaqs = async (req, res, next) => {
  try {
    const faqs = await Faq.find().select("question answer");
    const contactDetails = await Auth.findOne({ role: "superadmin" }).select(
      "supportEmail customerCarePhoneNumber"
    );
    // const responsedata = {
    //   faqs,
    //   supportEmail: contactDetails?.supportEmail,
    //   customerCarePhoneNumber: contactDetails?.customerCarePhoneNumber,
    // };
    return successHandler(res, faqs, "FAQs fetched successfully", 200);
  } catch (error) {
    next(error);
  }
};

// Get single FAQ by ID
const getFaqById = async (req, res) => {
  try {
    const { id } = req.params;
    const faq = await Faq.findById(id);

    if (!faq) {
      return res.status(404).json({ message: "FAQ not found" });
    }

    res.status(200).json({ data: faq });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Update FAQ by ID
const updateFaq = async (req, res) => {
  const { id } = req.params;
  const { question, answer } = req.body;

  const updatedFaq = await Faq.findByIdAndUpdate(
    id,
    { question, answer },
    { new: true },
  );

  if (!updatedFaq) {
    return errorHandler(res, "FAQ not found");
  }

  successHandler(res, updatedFaq, "FAQ updated successfully", 200);
};

// Delete FAQ by ID
const deleteFaq = async (req, res, next) => {
  const { id } = req.params;
  const deletedFaq = await Faq.findByIdAndDelete(id);

  if (!deletedFaq) {
    return errorHandler(res, "FAQ not found");
  }
  
  return successHandler(res, {}, "FAQ deleted successfully", 200);
};

module.exports = {
  updateSettings,
  getSystemSettings,
  createFaq,
  updateFaq,
  getAllFaqs,
  deleteFaq,
};
