const { faker } = require('@faker-js/faker');
const Scholarship = require("../../model/ScholarshipSchema");
const { User: users } = require("../../model/user");
const Universities = require("../../model/University");
const Coursetype = require("../../model/collegecourses");
const Branchnames = require("../../model/branches");
const StudentAdmission = require("../../model/profileinfo");

// Function to get a random document from a collection
const getRandomDocument = async (model) => {
  const count = await model.countDocuments();
  const randomIndex = Math.floor(Math.random() * count);
  return model.findOne().skip(randomIndex);
};

const generateDummyData = async () => {
  // Fetch random records from referenced models
  const student = await getRandomDocument(users);
  const college = await getRandomDocument(Universities);
  const course = await getRandomDocument(Coursetype);
  const branch = await getRandomDocument(Branchnames);
  const admission = await getRandomDocument(StudentAdmission);

  const scholarshipData = {
    student_id: student._id,
    college_id: "678d311c4864188402a60a80",
    course_id: course._id,
    branch_id: branch._id,
    studentadmission_id: admission._id,
    year_of_study: faker.number.int({ min: 1, max: 4 }),
    scholarship_type: faker.helpers.arrayElement(["Merit", "Need-based"]),
    amount: faker.number.int({ min: 1000, max: 50000 }),
    approval_status: faker.helpers.arrayElement(["Approved", "Pending", "Rejected"]),
    approval_date: faker.date.past(),
    applied_date: faker.date.recent(),
    remark: faker.lorem.sentence(),
    payment_status: faker.helpers.arrayElement(["Paid", "Pending"]),
    payment_method: faker.helpers.arrayElement(["Bank Transfer", "Voucher", "Check"]),
    payment_date: faker.date.recent(),
    scholarship_gateway_id: faker.string.uuid()
  };

  return scholarshipData;
};

// Insert dummy data into the database
const insertDummyScholarships = async (req, res) => {
  try {
    const dummyScholarships = [];
    const numRecords = 10;

    for (let i = 0; i < numRecords; i++) {
      const scholarshipData = await generateDummyData();
      dummyScholarships.push(scholarshipData);
    }

    const insertedScholarships = await Scholarship.create(dummyScholarships);
    
    return res.status(200).json({
      message: `${insertedScholarships.length} dummy scholarships added successfully!`,
      scholarships: insertedScholarships
    });
  } catch (err) {
    console.error("Error inserting dummy data:", err);
    return res.status(500).json({ 
      message: "Error inserting dummy scholarships",
      error: err.message 
    });
  }
};

module.exports = { 
  insertDummyScholarships,
  generateDummyData 
};