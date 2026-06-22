const University = require("../model/University");
const XLSX = require("xlsx");
const { faker } = require("@faker-js/faker");
const multer = require("multer");
const { State } = require("../model/state");
const Course = require("../model/branchdetails");
const reviewsmodel = require("../model/collegereviews");
const accreditationModel = require("../model/accreditation");
const { City } = require("../model/city");
const gallerymodel = require("../model/gallery");
const facultymodel = require("../model/faculty");
const coursetypemodle = require("../model/collegecourses");
const branchmodel = require("../model/branches");
const EntranceExam = require("../model/entranceexam")
const storage = multer.memoryStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads"); // Save to 'uploads' folder
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname); // Name the file with timestamp
  },
});

const upload = multer({ storage: storage });

const generateFeeDetails = (courseType, numberOfSemesters = 8) => {
  // Default Fee Range for different categories
  const feeRanges = {
    engineering: {
      tuitionFee: { min: 70000, max: 200000 },
      hostelFee: { min: 50000, max: 100000 },
      miscellaneousFee: { min: 20000, max: 50000 },
    },
    medical: {
      tuitionFee: { min: 500000, max: 2000000 },
      hostelFee: { min: 70000, max: 150000 },
      miscellaneousFee: { min: 30000, max: 70000 },
    },
    diploma: {
      tuitionFee: { min: 50000, max: 100000 },
      hostelFee: { min: 30000, max: 70000 },
      miscellaneousFee: { min: 10000, max: 30000 },
    },
    law: {
      tuitionFee: { min: 100000, max: 500000 },
      hostelFee: { min: 40000, max: 80000 },
      miscellaneousFee: { min: 20000, max: 50000 },
    },
  };

  const feeDetails = feeRanges[courseType] || feeRanges["engineering"];

  const semesterFees = {
    general: Array.from({ length: numberOfSemesters }, (_, index) => ({
      semester: `${index + 1}st`,
      tuitionFee: faker.number.int({
        min: feeDetails?.tuitionFee?.min ?? 1000,
        max: feeDetails?.tuitionFee?.max ?? 2000,
      }),
      hostelFee: faker.number.int({
        min: feeDetails?.hostelFee?.min ?? 1000,
        max: feeDetails?.hostelFee?.max ?? 3000,
      }),
      miscellaneousFee: faker.number.int({
        min: feeDetails?.miscellaneousFee?.min ?? 1000,
        max: feeDetails?.miscellaneousFee?.max ?? 5000,
      }),
    })),

    obc: Array.from({ length: numberOfSemesters }, (_, index) => ({
      semester: `${index + 1}st`,
      tuitionFee: faker.number.int({
        min: feeDetails?.tuitionFee?.min, // Example discount for OBC
        max: feeDetails?.tuitionFee?.max,
      }),
      hostelFee: faker.number.int({
        min: feeDetails?.hostelFee?.min, // Example discount for OBC
        max: feeDetails?.hostelFee?.max,
      }),
      miscellaneousFee: faker.number.int({
        min: feeDetails?.miscellaneousFee?.min, // Example discount for OBC
        max: feeDetails?.miscellaneousFee?.max,
      }),
    })),

    sc_st: Array.from({ length: numberOfSemesters }, (_, index) => ({
      semester: `${index + 1}st`,
      tuitionFee: faker.number.int({
        min: feeDetails?.tuitionFee?.min, // Example discount for SC/ST
        max: feeDetails?.tuitionFee?.max,
      }),
      hostelFee: faker.number.int({
        min: feeDetails?.hostelFee?.min, // Example discount for SC/ST
        max: feeDetails?.hostelFee?.max,
      }),
      miscellaneousFee: faker.number.int({
        min: feeDetails?.miscellaneousFee?.min, // Example discount for SC/ST
        max: feeDetails?.miscellaneousFee?.max,
      }),
    })),
  };

  return semesterFees;
};

const handleBranches = async (selectedCourses, courseType) => {
  const branchPromises = selectedCourses.map(async (courseName) => {
    // Check if the branch exists for the given course type
    const existingBranch = await branchmodel.findOne({
      branchName: courseName,
    });

    if (existingBranch) {
      // If branch exists, return the branch ID
      return existingBranch._id;
    } else {
      // If branch doesn't exist, create a new branch and return the new branch ID
      const newBranch = new branchmodel({
        branchName: courseName,
      });
      await newBranch.save();
      return newBranch._id;
    }
  });

  // Await for all branches to be processed and return an array of branch IDs
  return Promise.all(branchPromises);
};

// Function to generate dummy data
async function generateDummyData() {
  const selectCategory = faker.helpers.arrayElement([
    "engineering",
    "medical",
    "law",
    "diploma",
  ]);

  const courseCategories = {
    engineering: [
      "B.Tech in Computer Science and Engineering",
      "B.Tech in Electrical Engineering",
      "B.Tech in Mechanical Engineering",
      "B.Tech in Civil Engineering",
      "B.Tech in Chemical Engineering",
      "B.Tech in Aerospace Engineering",
      "B.Tech in Biotechnology",
    ],
    medical: [
      "MBBS in Medicine",
      "BDS in Dentistry",
      "BAMS in Ayurvedic Medicine",
      "BHMS in Homeopathic Medicine",
      "BPT in Physiotherapy",
      "B.Sc in Nursing",
      "BMLT in Medical Laboratory Technology",
    ],
    diploma: [
      "Diploma in Computer Science Engineering",
      "Diploma in Electrical Engineering",
      "Diploma in Mechanical Engineering",
      "Diploma in Civil Engineering",
      "Diploma in Electronics Engineering",
      "Diploma in Software Engineering",
      "Diploma in Industrial Engineering",
    ],
    law: [
      "BA LLB (Bachelor of Arts and Law)",
      "BBA LLB (Bachelor of Business Administration and Law)",
      "LLB in Law",
      "LLM in Law",
    ],
  };

  const entranceExams = {
    engineering: ["JEE Main", "GATE", "JEE Advanced"],
    medical: ["NEET", "AIIMS", "JIPMER"],
    diploma: ["JEECUP", "POLYTECHNIC", "CET"],
    law: ["CLAT", "LSAT", "AILET"],
  };

  const courseDurations = {
    engineering: "4 years",
    medical: "5.5 years",
    diploma: "3 years",
    law: "5 years",
  };

  const selectedCourses = Array.from({ length: 3 }, () =>
    faker.helpers.arrayElement(courseCategories[selectCategory])
  );

  const generateBranches = (courseName) => {
    const numberOfBranches = faker.number.int({ min: 1, max: 5 });
    return Array.from({ length: numberOfBranches }, () => ({
      branchName: courseName,
      eligibility: faker.number.int({ min: 60, max: 300 }),
      cutoffmarks: faker.number.int({ min: 50, max: 200 }), // Add cutoff marks
      availableSeats: faker.number.int({ min: 10, max: 100 }), // Add available seats
      applicationDetails: {
        applicationStart: faker.date.past(1).toISOString(), // Add application start date
        applicationEnd: faker.date.future(1).toISOString(), // Add application end date
      },
    }));
  };

  const branches = selectedCourses.flatMap((courseName) =>
    generateBranches(courseName)
  );

  const feeDetails = generateFeeDetails(selectCategory);

  console.log(feeDetails);

  const branchIds = await handleBranches(selectedCourses, selectCategory);

  const uniqueData = branches.filter(
    (value, index, self) =>
      index === self.findIndex((t) => t.branchName === value.branchName)
  );

  const entranceexamdata = faker.helpers.arrayElement(
    entranceExams[selectCategory]
  );

  const opdata = await Promise.all(
    uniqueData?.map(async (ele) => {
      const dataid = await branchmodel.findOne({ branchName: ele?.branchName });

      return {
        ...ele,
        branchName: dataid?._id, 
        eligibility:
          ele?.eligibility || faker.number.int({ min: 60, max: 300 }),
        cutoffmarks:
          ele?.cutoffmarks || faker.number.int({ min: 50, max: 200 }),
        availableSeats:
          ele?.availableSeats || faker.number.int({ min: 10, max: 100 }),
        applicationDetails: {
          applicationStart:
            ele?.applicationDetails?.applicationStart ||
            faker.date.past(1).toISOString(),
          applicationEnd:
            ele?.applicationDetails?.applicationEnd ||
            faker.date.future(1).toISOString(),
        },
        // entranceExams: {
        //   examName: entranceexamdata,
        //   cutoffRanks: [
        //     {
        //       category: "General",
        //       rank: faker.number.int({ min: 1, max: 1000 }),
        //     },
        //     {
        //       category: "OBC",
        //       rank: faker.number.int({ min: 1, max: 5000 }),
        //     },
        //     {
        //       category: "SC & ST",
        //       rank: faker.number.int({ min: 1, max: 10000 }),
        //     },
        //     {
        //       category: "EWS",
        //       rank: faker.number.int({ min: 1, max: 3000 }),
        //     },
        //   ],
        // },
      };
    })
  );

  const tuitionFee = faker.number.int({
    min: feeDetails.general[0]?.tuitionFee.max,
    max: feeDetails.general[0]?.tuitionFee.min,
  });
  const hostelFee = faker.number.int({
    min: feeDetails.general[0]?.hostelFee.max,
    max: feeDetails.general[0]?.hostelFee.max,
  });
  const miscellaneousFee = faker.number.int({
    min: feeDetails.general[0]?.miscellaneousFee.max,
    max: feeDetails.general[0]?.miscellaneousFee.max,
  });

  const totalFee = tuitionFee + hostelFee + miscellaneousFee;

  const accreditationMap = {
    engineering: {
      accreditationBody: faker.helpers.arrayElement([
        "AICTE (All India Council for Technical Education)",
        "NAAC (National Assessment and Accreditation Council)",
        "NBA (National Board of Accreditation)",
      ]),
      accreditationStatus: faker.helpers.arrayElement([
        "A+",
        "A",
        "B+",
        "B",
        "C",
        "NA",
      ]),
    },
    medical: {
      accreditationBody: "NMC (National Medical Commission)",
      accreditationStatus: faker.helpers.arrayElement([
        "A+",
        "A",
        "B+",
        "B",
        "C",
        "NA",
      ]),
    },
    diploma: {
      accreditationBody: "AICTE (All India Council for Technical Education)",
      accreditationStatus: faker.helpers.arrayElement([
        "A+",
        "A",
        "B+",
        "B",
        "C",
        "NA",
      ]),
    },
    law: {
      accreditationBody: "BCI (Bar Council of India)",
      accreditationStatus: faker.helpers.arrayElement([
        "A+",
        "A",
        "B+",
        "B",
        "C",
        "NA",
      ]),
    },
  };

  // const entranceexamdata = faker.helpers.arrayElement(
  //   entranceExams[selectCategory]
  // );

  const existcategory = await coursetypemodle.find({
    courseType: selectCategory,
  });

  let categoryId;
  // if (existcategory?.length > 0) {
  //   // If the category exists, use its ID
  //   categoryId = existcategory[0]._id;
  // } else {
  //   // If the category does not exist, create it and use the new ID
  //   const newCategory = await coursetypemodle.create({
  //     courseType: selectCategory,
  //   });
  //   categoryId = newCategory._id;
  // }
  const courseType = await coursetypemodle.findOneAndUpdate(
    { courseType: selectCategory },
    { $setOnInsert: { courseType: selectCategory } },
    {
      upsert: true,
      new: true,
      runValidators: true
    }
  );
  categoryId = courseType._id

  const savedCourses = await Course.insertMany(
    selectedCourses.map((courseName) => ({
      branches: opdata,
      coursename: categoryId,

      duration: courseDurations[selectCategory],
      totalfee: totalFee,
      // feeDetails: {
      //   tuitionFee: tuitionFee,
      //   hostelFee: hostelFee,
      //   miscellaneousFee: miscellaneousFee,
      //   totalFee: totalFee,
      // },
      feeDetails: generateFeeDetails(selectCategory),

      // feeDetails: {
      //   general: [
      //     {
      //       tuitionFee: tuitionFee,
      //       hostelFee: hostelFee,
      //       miscellaneousFee: miscellaneousFee,
      //       semister: "1st",
      //     },
      //   ],
      //   obc: [
      //     {
      //       tuitionFee: tuitionFee,
      //       hostelFee: hostelFee,
      //       miscellaneousFee: miscellaneousFee,
      //       semister: "1st",
      //     },
      //   ],
      //   sc_st: [
      //     {
      //       tuitionFee: tuitionFee,
      //       hostelFee: hostelFee,
      //       miscellaneousFee: miscellaneousFee,
      //       semister: "1st",
      //     },
      //   ],
      // },
      entranceExam: entranceexamdata,
      // entranceExams: {
      //   examName: entranceexamdata,
      //   cutoffRanks: [
      //     {
      //       category: "General",
      //       rank: faker.number.int({ min: 1, max: 1000 }),
      //     },
      //     {
      //       category: "OBC",
      //       rank: faker.number.int({ min: 1, max: 5000 }),
      //     },
      //     {
      //       category: "SC & ST",
      //       rank: faker.number.int({ min: 1, max: 10000 }),
      //     },
      //     {
      //       category: "EWS",
      //       rank: faker.number.int({ min: 1, max: 3000 }),
      //     },
      //   ],
      // },
      eligibilityCriteria: `10+2 with 75% and ${entranceexamdata}`,
    }))
  );

  const reviews = Array.from({ length: 3 }, () => ({
    reviewerName: faker.person.fullName(),
    rating: faker.number.float({ min: 1, max: 5, precision: 0.1 }),
    comments: faker.lorem.sentence(),
    date: faker.date.recent().toISOString(),
    facilityName: faker.helpers.arrayElement([
      "academic",
      "faculty",
      "campus",
      "hostel",
      "Social life",
      "placement",
    ]),
  }));

  const savedReviews = await reviewsmodel.insertMany(reviews);

  const accreditationData = {
    accreditationBody: accreditationMap[selectCategory].accreditationBody,
    accreditationStatus: accreditationMap[selectCategory].accreditationStatus,
    accreditationDate: faker.date.past(5).toISOString(),
  };

  const savedAccreditations = await accreditationModel.create(
    accreditationData
  );

  const savegallery = {
    events: Array.from({ length: 3 }, () => ({
      eventName: faker.lorem.words(3),
      eventDate: faker.date.future(),
      eventImage: faker.image.urlLoremFlickr(),
    })),
    campus: Array.from({ length: 3 }, () => ({
      campusName: faker.lorem.words(2),
      campusImage: faker.image.urlLoremFlickr(),
    })),
    videos: Array.from({ length: 2 }, () => ({
      videoTitle: faker.lorem.words(4),
      // videoUrl: https://www.youtube.com/watch?v=${faker.random.alpha(11)},
      videoThumbnail: faker.image.urlLoremFlickr("tech", true), // Random video thumbnail
    })),
  };

  const savedgallery = await gallerymodel.create(savegallery);

  const savefaculty = Array.from({ length: 5 }, () => ({
    name: faker.person.fullName(),
    designation: faker.helpers.arrayElement([
      "Professor",
      "Associate Professor",
      "Assistant Professor",
      "Lecturer",
    ]),
    department: faker.helpers.arrayElement([
      "Computer Science",
      "Mechanical Engineering",
      "Electrical Engineering",
      "Civil Engineering",
      "Law",
      "Business Administration",
      "Mathematics",
      "Biology",
    ]),
    profilePicture: faker.image.avatar(),
    email: faker.internet.email(),
  }));

  const savedFaculty = await facultymodel.insertMany(savefaculty);

  const entranceExamName = faker.helpers.arrayElement(entranceExams[selectCategory]);

// Atomic upsert operation
const exam = await EntranceExam.findOneAndUpdate(
  { examName: entranceExamName },
  {
    $setOnInsert: { examName: entranceExamName },
    $addToSet: { courses: categoryId }
  },
  { 
    upsert: true,
    new: true,
    runValidators: true
  }
);

  // Add cutoff ranks for each category
  const cutoffRanks = [
    { category: "General", rank: faker.number.int({ min: 1, max: 1000 }) },
    { category: "OBC", rank: faker.number.int({ min: 1, max: 5000 }) },
    { category: "SC_ST", rank: faker.number.int({ min: 1, max: 10000 }) },
    { category: "EWS", rank: faker.number.int({ min: 1, max: 3000 }) },
  ];

  return {
    description: faker.lorem.paragraph(),
    rating: faker.number.float({ min: 1, max: 5, precision: 0.1 }),
    fees: faker.number.int({ min: 10000, max: 50000 }),
    palcements: {
      averagepackage: faker.number.int({ min: 5, max: 12 }),
      highestpackage: faker.number.int({ min: 12, max: 50 }),
    },

    boardOrUniversity: faker.helpers.arrayElement(["Board", "University"]),
    courses: savedCourses.map((course) => course._id),

    reviews: savedReviews?.map((ele) => ele?._id),

    accreditation: savedAccreditations?._id,
    logo: faker.image.urlLoremFlickr(),
    gallery: savedgallery._id,
    faculty: savedFaculty?.map((ele) => ele?._id),
    entranceExams: [{ exam: exam._id, cutoffRanks }],
  };
}

// Helper function to chunk an array
const chunkArray = (array, size) => {
  const result = [];
  for (let i = 0; i < array.length; i += size) {
    result.push(array.slice(i, i + size));
  }
  return result;
};

// Function to insert data in chunks
const insertInChunks = async (data) => {
  const chunkedData = chunkArray(data, 30);

  for (let i = 0; i < chunkedData.length; i++) {
    await Promise.all([University.insertMany(chunkedData[i])]);
    console.log(`Inserted chunk ${i + 1} of ${chunkedData.length}`);
  }
};

// Controller function to handle file upload and processing
const createManyUniversities = async (req, res) => {
  try {
    await University.deleteMany({});
    await Course.deleteMany({});
    await reviewsmodel.deleteMany({});
    await accreditationModel.deleteMany({});
    await gallerymodel.deleteMany({});
    await facultymodel.deleteMany({});
    await coursetypemodle.deleteMany({});
    await branchmodel.deleteMany({});
    await EntranceExam.deleteMany({});

    console.log("Cleared all existing data");
    if (req.file) {
      const filePath = req.file.path;
      console.log("Reading file from:", filePath);

      const workbook = XLSX.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      let data = XLSX.utils.sheet_to_json(worksheet);

      // Generate dummy data for each row and wait for completion
      const limitedData = data.slice(0, 30);
      const newData = await Promise.all(
        limitedData.map(async (row) => ({
          ...row,
          ...(await generateDummyData()),
        }))
      );

      const universitiesData = await Promise.all(
        newData.map(async (ele) => {
          const stateName = ele.State;
          const cityname = ele.District;

          // Mapping State to ObjectId
          const matchingState = await State.findOne({ name: stateName });
          const stateObjectId = matchingState ? matchingState._id : null;

          // Ensure boardOrUniversity is populated
          const boardOrUniversity = ele.boardOrUniversity || "University";

          // Map city to ObjectId
          const matchingCity = await City.findOne({ name: cityname });
          const cityObjectId = matchingCity ? matchingCity._id : null;

          return {
            ...ele,
            State: stateObjectId,
            District: cityObjectId,
            boardOrUniversity: boardOrUniversity,
          };
        })
      );

      // Insert in chunks
      await insertInChunks(universitiesData);

      return res.status(200).json({
        success: true,
        message: "Excel file processed and dummy data added.",
        data: universitiesData.slice(0, 1),
      });
    }

    const dummyData = await generateDummyData();
    return res.status(200).json({
      success: true,
      message: "Generated dummy data.",
      data: dummyData,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while processing the request.",
      error: error.message,
    });
  }
};

module.exports = { upload, createManyUniversities };
