const error = require("./src/middlewares/error");
const admissionRoute = require("./src/routes/profileroutes");
const collegeRouteOld = require("./src/routes/collegesroute");
const coursesRoute = require("./src/routes/coursesroute");
const studentapplications = require("./src/routes/applicationroute");
const videocourses = require("./src/routes/videocourses");
const enrollroutes = require("./src/routes/enrollroute");
const uploadstudentdocuments = require("./src/routes/uploaddocs");
const collegeprediction = require("./src/routes/collegepredictor");
const collegeadmincourses = require("./src/routes/admin/collegecourses");
const dashboardroutes = require("./src/routes/admin/dashboard");
const studentscholorships = require("./src/routes/admin/scholorshiproute");
const faculty = require("./src/routes/admin/facultyroute");
const reviews = require("./src/routes/collegereviews");
const placements = require("./src/routes/admin/placementroute");
const events = require("./src/routes/admin/collegeevents");
const usermanagement = require("./src/routes/admin/usermanagement");
const aboutcollege = require("./src/routes/admin/aboutcollege");
const systemnotifications = require("./src/routes/admin/notificationroute");
const collegeUsers = require("./src/routes/superadmin/collegeuser");
const collegestudentmanagement = require("./src/routes/admin/studentsroute");
const superadmindashboard = require("./src/routes/superadmin/superadmindashboardroutes");
const superadminstudentmanagement = require("./src/routes/superadmin/studentmanagement");
const superadmincollegemanagement = require("./src/routes/superadmin/collegemanagement");
const superadminscholorshipmanagement = require("./src/routes/superadmin/scholorshiproutes");
const superadminadminmanagement = require("./src/routes/superadmin/adminmanagement");
const superadminsettings = require("./src/routes/superadmin/settings");
const scholorships = require("./src/routes/scholorship");
const transactions = require("./src/routes/payments");
const studentloan = require("./src/routes/studentLoanroute");
const collegeAdminGalleryRoute = require("./src/routes/collegeAdmin/gallery.routes");
const reviewRoutes = require("./src/routes/reviewRoutes");
const apiLogRoute = require("./src/routes/apiLogRoute");
const allCollegesData = require("./src/routes/superadmin/collegemanagement/collegemanagement");
const adminBanner = require("./src/routes/admin/banner.route");

// protected & public routes
const locationRoute = require("./src/routes/location.routes");
const otpRoute = require("./src/routes/otp.routes");
const collegeRoute = require("./src/routes/college.routes");
const userRoute = require("./src/routes/user.routes");
const authRoute = require("./src/routes/auth.routes");
const courseMasterRoute = require("./src/routes/course.master.routes");
const branchMasterRoute = require("./src/routes/branch.master.routes");

// college admin routes
const collegeAdminRoute = require("./src/routes/collegeAdmin/college.routes");
const collegeAdminAuthRoute = require("./src/routes/collegeAdmin/auth.routes");
const collegeAdminUserRoute = require("./src/routes/collegeAdmin/user.routes");
const collegeAdminFacilityRoutes = require("./src/routes/collegeAdmin/facility.routes");

// admin routes
const adminAuthRoute = require("./src/routes/admin/auth.routes");
const adminCourseMasterRoute = require("./src/routes/admin/course.master.routes");
const adminBranchMasterRoute = require("./src/routes/admin/branch.master.routes");
const adminCollegeRoute = require("./src/routes/admin/college.routes");
const adminAccreditationBodyRoute = require("./src/routes/admin/accreditationBody.routes");

//user routes
const userEnquiryFormRoute = require("./src/routes/userEnquiryForm.route");

// website routes
const homePageRoute = require("./src/routes/user/homePage")
const collegeRouteUser = require("./src/routes/user/college.route")
const courseRouteUser = require("./src/routes/user/course.route");
const { apiLogger } = require("./src/middlewares/apiLogger");

const configureRoutes = (app) => {
  app.use(apiLogger); // Apply API Logger middleware to all routes
  
  app.get("/api", (req, res) => {
    res.status(200).json("Welcome to Home Page");
  });

  // app.use("/api/auth", admissionRoute);
  app.use("/api", collegeRouteOld);
  app.use("/api", coursesRoute);
  app.use("/api", studentapplications);
  app.use("/api", videocourses);
  app.use("/api", uploadstudentdocuments);
  app.use("/api/course", enrollroutes);
  app.use("/api", collegeprediction);
  app.use("/api", collegeadmincourses);
  app.use("/api", dashboardroutes);
  app.use("/api", studentscholorships);
  app.use("/api", faculty);
  app.use("/api", reviews);
  app.use("/api/reviews", reviewRoutes);
  app.use("/api", placements);
  app.use("/api", events);
  app.use("/api", usermanagement);
  app.use("/api", aboutcollege);
  app.use("/api", scholorships);
  app.use("/api", systemnotifications);
  app.use("/api", collegestudentmanagement);
  app.use("/api", transactions);

  
  // protected & public API's
  app.use("/api/otp", otpRoute);
  app.use("/api/colleges", collegeRoute);
  app.use("/api/locations", locationRoute);
  app.use("/api/auth", authRoute);
  app.use("/api/users", userRoute);
  app.use("/api/course-master", courseMasterRoute);
  app.use("/api/branch-master", branchMasterRoute);

  // admin API's
  app.use("/api/admin/auth", adminAuthRoute);
  app.use("/api/admin/colleges", adminCollegeRoute);
  app.use("/api/admin/course-master", adminCourseMasterRoute);
  app.use("/api/admin/branch-master", adminBranchMasterRoute);
  app.use("/api/admin/accreditation-body", adminAccreditationBodyRoute);

  // college admin API's
  app.use("/api/college-admin", collegeAdminUserRoute);
  app.use("/api/college-admin/auth", collegeAdminAuthRoute);
  app.use("/api/college-admin/college", collegeAdminRoute);
  app.use("/api/college-admin/gallery", collegeAdminGalleryRoute);
  app.use("/api/college-admin/facility", collegeAdminFacilityRoutes);


  app.use("/api", studentloan);

  app.use("/api", collegeUsers);
  app.use("/api/super-admin", superadmindashboard);
  app.use("/api/super-admin", superadminstudentmanagement);
  app.use("/api/super-admin", superadmincollegemanagement);
  app.use("/api/super-admin", superadminscholorshipmanagement);
  app.use("/api/super-admin", superadminadminmanagement);
  app.use("/api/super-admin/banner", adminBanner);
  app.use("/api/super-admin", superadminsettings);
  app.use("/api/super-admin", allCollegesData);
  app.use("/api/super-admin", apiLogRoute);

  //user routes
  
  app.use("/api/user/enquiry-form", userEnquiryFormRoute);

  //website routes
  app.use("/api/user", homePageRoute);
  app.use("/api/user/college",collegeRouteUser);
  app.use("/api/user/course", courseRouteUser);


  // error handler
  app.use(error)
};

module.exports = { configureRoutes };
