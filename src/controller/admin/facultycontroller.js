const commonHelper = require("../../helper/commonHelper");
const { uploadToS3, deleteFromS3 } = require("../../helper/uploadHelpers");
const branches = require("../../model/branches");
const Faculty = require("../../model/FacultySchema");
const { errorHandler, successHandler } = require("../../utils/utils");
const generateCustomId = require("../../utils/idGenerator.util");
const University = require("../../model/University");


const createFaculty = async (req, res) => {
  let uploadedImageUrl = null;

  try {
    const facultyImagedata = req.file;

    const { collegeId } = req.user;
    const { email } = req.body;

    const university = await University.findById(collegeId);
    if (!university)
      return res
        .status(404)
        .json({ success: false, message: "University not found" });

    if (req.user.role !== "college_admin") {
      return errorHandler(res, "You can only add faculty to your college", 403);
    }

    if (email) {
      const isExistFaculty = await Faculty.findOne({ email: email });

      if (isExistFaculty) {
        return errorHandler(res, "Already registered with this mail is");
      }
    }
    if (!email) {
      delete req.body.email;
    }

    if (facultyImagedata) {
      uploadedImageUrl = await uploadToS3(facultyImagedata, "faculty_details");
    }

    const facultyId = await generateCustomId({
      type: "faculty",
      prefix: "FAC",
      collegeName: university.Name,
    });

    const payload = {
      facultyId,
      ...req.body,
      facultyImage: uploadedImageUrl,
      collegeId: collegeId,
    };

    const newFaculty = await Faculty.create(payload);
    if (!newFaculty) {
      await deleteFromS3(uploadedImageUrl);
      return errorHandler(res, "Faculty Creation Failed", 200);
    }
    return successHandler(res, newFaculty, "Faculty Created Successfully", 201);
  } catch (err) {
    console.error(err);
    if (uploadedImageUrl) {
      return deleteFromS3(uploadedImageUrl);
    }
    return errorHandler(res, err.message, 500);
  }
};

const getFaculty = async (req, res) => {
  try {
    const { page = 1, pagesize = 10, searchQuery } = req.body;
    const { collegeId } = req.user;
  
    let faculty;

    const query = {
      collegeId: collegeId,
    };

    const options = {
      populate: [{ path: "department", select: "branchName" }],
      page: parseInt(page),
      pagesize: parseInt(pagesize),
      select:
        "first_name last_name email designation department experience status",
    };

    if (searchQuery) {
      query.$or = [
        { first_name: { $regex: searchQuery, $options: "i" } },
        { last_name: { $regex: searchQuery, $options: "i" } },
        { email: { $regex: searchQuery, $options: "i" } },
        { designation: { $regex: searchQuery, $options: "i" } },
      ];
    }

    if (req.user.role === "superadmin") {
      faculty = await commonHelper.find(Faculty, {}, options);
    } else {
      faculty = await Faculty.find(query)
        .populate("courseInfo","courseType")
        .populate("departmentInfo", "branchName")
        .select(
          "facultyId first_name last_name email designation department experience status"
        )
        .lean();
    }
    
    const response = faculty?.map(
      ({ first_name, last_name, ...each }) => ({
        ...each,
        fullName: first_name + " " + last_name,
        department: each.departmentInfo?.branchName || "N/A",
        courseType: each.courseInfo?.courseType || "N/A",
      })
    );

    paginationInfo = {
      currentPage: faculty.currentPage,
      pageSize: parseInt(pagesize),
      totalItems: faculty.totalData,
      totalPages: faculty.totalPages,
    };

    successHandler(
      res,
      response,
      "Faculty data fetched successfully",
      200,
      "Success",
      paginationInfo
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching faculty data" });
  }
};

const singleFaculty = async (req, res, next) => {
  try {
    const { facultyId } = req.body;

    if (!facultyId) {
      return errorHandler(res, "Invalid faculty ");
    }

    const facultyDetails = await Faculty.findById({ _id: facultyId }).lean();

    if (!facultyDetails) {
      return errorHandler(res, "Faculty not found");
    }

    successHandler(res, facultyDetails);
  } catch (error) {
    next(error);
  }
};

const updateFaculty = async (req, res, next) => {
  try {
    const { facultyId } = req.body;
    const {
      first_name,
      last_name,
      phone_number,
      designation,
      department,
      profilePicture,
      email,
      gender,
    } = req.body;

    const faculty = await Faculty.findById(facultyId);
    if (!faculty) {
      return res.status(404).json({ message: "Faculty not found" });
    }
    if (req.user.role !== "college_admin") {
      return res
        .status(403)
        .json({ message: "You can only update faculty from your own college" });
    }

    faculty.first_name = first_name || faculty.first_name;
    faculty.last_name = last_name || faculty.last_name;
    faculty.phone_number = phone_number || faculty.phone_number;
    faculty.designation = designation || faculty.designation;
    faculty.department = department || faculty.department;
    faculty.profilePicture = profilePicture || faculty.profilePicture;
    faculty.email = email || faculty.email;
    faculty.gender = gender || faculty.gender;

    await faculty.save();
    successHandler(res, faculty);
  } catch (err) {
    next(err);
  }
};

const deleteFaculty = async (req, res) => {
  try {
    const { facultyId } = req.body;
    const { role, collegeId } = req.user;

    // Find faculty by both facultyId and collegeId
    const faculty = await Faculty.findOne({
      _id: facultyId,
      collegeId: collegeId,
    });

    if (!faculty) {
      return res.status(404).json({ message: "Faculty not found" });
    }

    if (role !== "college_admin") {
      return res
        .status(403)
        .json({
          message: "College Admin only delete faculty from your own college",
        });
    }

    await Faculty.findByIdAndDelete(facultyId);
    res.status(200).json({ message: "Faculty deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting faculty" });
  }
};

const allBranches = async (req, res) => {
  try {
    const { collegeId } = req.user;
    const allbranches = await branches
      .find({ collegeId: collegeId })
      .select("branchName")
      .lean();

    successHandler(res, allbranches);
  } catch (error) {
    next(error);
  }
};


module.exports = {
  createFaculty,
  getFaculty,
  updateFaculty,
  deleteFaculty,
  singleFaculty,
  allBranches,
};
