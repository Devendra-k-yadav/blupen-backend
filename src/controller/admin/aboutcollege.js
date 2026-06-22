const { default: mongoose } = require("mongoose");
const collegedata = require("../../model/University");
const Branch = require("../../model/branches");
const Faculty = require("../../model/FacultySchema");
const CourseType = require("../../model/collegecourses");
const { successHandler, errorHandler } = require("../../utils/utils");
const { uploadToS3 } = require("../../helper/uploadHelpers");
const University = require("../../model/University");
const Accrediatation = require("../../model/accreditation");

const aboutCollege = async (req, res, next) => {
  try {
    const { collegeId } = req.user;
    const aboutCollege = await collegedata.findById({ _id: collegeId }).lean()

    const accrediatations = await Accrediatation.find({ collegeId }).select("-collegeId -createdAt -updatedAt").lean();
    aboutCollege.accrediatations = accrediatations;
    aboutCollege.totalCourses = await CourseType.countDocuments({ collegeUserId: collegeId });

    const courseIds  = await CourseType.find({ collegeUserId: collegeId }).select("_id");
    aboutCollege.totalBranches = await Branch.countDocuments({ collegeId, courseName: { $in: [...courseIds.map(({ _id }) => _id)] } });
    
    aboutCollege.totalFaculty = await Faculty.countDocuments({ collegeId });

    return successHandler(res, aboutCollege);
  } catch (error) {
    next(error);
  }
};


const updateCollegedetails = async (req, res, next) => {
  try {
    const { id, accreditations } = req.body;

    if (!id) {
      return res.status(400).json({ message: "University id required" });
    }

    const university = await University.findById(id);
    if (!university) {
      return res.status(404).json({ message: "University not found" });
    }

    const updateFields = {};
    const files = req.files || [];

    // ================= FILE HANDLING =================

    const logoFile = files.find((f) => f.fieldname === "logo");
    const brochureFile = files.find((f) => f.fieldname === "brochure");

    if (logoFile) {
      updateFields.logo = await uploadToS3(logoFile);
    }

    if (brochureFile) {
      updateFields.brochure = await uploadToS3(brochureFile);
    }

    // ================= SOCIAL MEDIA LINKS (OPTIONAL) =================

    if (req.body.socialMediaLinks) {
      let socialMediaLinks;

      try {
        socialMediaLinks =
          typeof req.body.socialMediaLinks === "string"
            ? JSON.parse(req.body.socialMediaLinks) // FormData
            : req.body.socialMediaLinks; // JSON
      } catch (err) {
        return res.status(400).json({
          message: "Invalid socialMediaLinks format",
        });
      }

      updateFields.socialMediaLinks = {
        ...(university.socialMediaLinks || {}),
        ...socialMediaLinks,
      };
    }

    // ================= TEXT + NUMBER HANDLING =================

    const numberFields = [
      "YearOfEstablishment",
      "rating",
      "minFee",
      "maxFee",
      "registrationfee",
    ];

    Object.keys(req.body).forEach((key) => {
      if (
        !["id", "accreditations", "socialMediaLinks"].includes(key) &&
        req.body[key] !== ""
      ) {
        updateFields[key] = numberFields.includes(key)
          ? Number(req.body[key])
          : req.body[key];
      }
    });

    // ================= UPDATE UNIVERSITY =================

    const updatedUniversity = await University.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true },
    ).lean();

    // ================= MULTIPLE ACCREDITATIONS =================

    if (accreditations) {
      const accreditationsList = Array.isArray(accreditations)
        ? accreditations
        : Object.values(accreditations);

      for (let i = 0; i < accreditationsList.length; i++) {
        const acc = accreditationsList[i];

        const accreditationData = {
          accreditationBody: acc.accreditationBody,
          accreditationStatus: acc.accreditationStatus,
          accreditationGrade: acc.accreditationGrade,
          certificateNumber: acc.certificateNumber,
          remarks: acc.remarks,
          accreditationDate: acc.accreditationDate
            ? new Date(acc.accreditationDate)
            : undefined,
          validFrom: acc.validFrom ? new Date(acc.validFrom) : undefined,
          validTill: acc.validTill ? new Date(acc.validTill) : undefined,
          accreditationScore: acc.accreditationScore
            ? Number(acc.accreditationScore)
            : undefined,
          collegeId: id,
          accreditationCertificate: acc.accreditationCertificate,
        };

        // Accreditation Report File
        const reportFile = files.find(
          (f) => f.fieldname === `accreditations[${i}][accreditationReport]`,
        );

        if (reportFile) {
          accreditationData.accreditationReport = await uploadToS3(reportFile);
        }

        // Accreditation Certificate File
        const certificateFile = files.find((f) => f.fieldname === `accreditations[${i}][accreditationCertificate]`);

        if (certificateFile) {
          accreditationData.accreditationCertificate = await uploadToS3(certificateFile);
        }

        // Remove undefined fields
        Object.keys(accreditationData).forEach((key) => {
          if (accreditationData[key] === undefined) {
            delete accreditationData[key];
          }
        });

        // Delete Accreditation
        if (acc.isDelete === "true" && acc._id) {
          await Accrediatation.findByIdAndDelete(acc._id);
        }
        // Update Accreditation
        else if (acc._id) {
          await Accrediatation.findByIdAndUpdate(
            acc._id,
            { $set: accreditationData },
            { new: true },
          );
        }
        // Create Accreditation
        else {
          await Accrediatation.create(accreditationData);
        }
      }
    }

    // ================= FETCH UPDATED ACCREDITATIONS =================

    const findAccreditation = await Accrediatation.find({
      collegeId: id,
    });

    const updatedDatedtails = {
      ...updatedUniversity,
      accreditations: findAccreditation,
    };

    return successHandler(
      res,
      updatedDatedtails,
      "University updated successfully",
      200,
      "Success",
    );
  } catch (error) {
    console.error("updateCollegedetails error:", error);
    next(error);
  }
};

const updateCollegeData = async (req, res, next) => {
  try {
    const { collegeId } = req.user;

    
    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid college ID format",
      });
    }

    // Check if college exists
    const college = await collegedata.findById(collegeId);
    if (!college) {
      return res.status(404).json({
        success: false,
        message: "College not found",
      });
    }

    // Fields that can be updated
    const updateableFields = [
      "AisheCode",
      "Name",
      "State",
      "District",
      "Website",
      "YearOfEstablishment",
      "Location",
      "CollegeType",
      "UniversityName",
      "UniversityType",
      "description",
      "rating",
      "fees",
      "registrationfee",
      "logo",
      "boardOrUniversity",
      "reviews",
      "Accreditation",
    ];

    // Create update object with only the fields that are provided
    const updateData = {};
    updateableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    // Update the college document
    const updatedCollege = await collegedata.findByIdAndUpdate(
      collegeId,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: "College details updated successfully",
      data: updatedCollege,
    });
  } catch (error) {
    next(error);
  }
};


module.exports = { aboutCollege, updateCollegedetails, updateCollegeData };
