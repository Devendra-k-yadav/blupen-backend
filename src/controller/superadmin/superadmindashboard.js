const moment = require("moment-timezone");

const Application = require("../../model/applicationSchema");
const Auth = require("../../model/auth");
const { User } = require("../../model/user");
const University = require("../../model/University");

const VALID_FILTERS = ["today", "thisWeek", "thisMonth", "allTime"];
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000; // UTC+5:30
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const dashboardDetails = async (req, res) => {
  const { filter = "thisMonth" } = req.query;

  if (!VALID_FILTERS.includes(filter)) {
    return res.status(400).json({
      success: false,
      message: `Invalid filter. Allowed values: ${VALID_FILTERS.join(", ")}`,
    });
  }

  const now = moment().tz("Asia/Kolkata");
  const currentYear = now.year();
  const currentMonth = now.month() + 1;
  const nowDate = now.toDate();

  const isAllTime = filter === "allTime";

  const getDateBounds = () => {
    if (filter === "today") {
      const start = now.clone().startOf("day");
      return {
        start: start.toDate(),
        end: nowDate,
        prevStart: start.clone().subtract(1, "day").toDate(),
        prevEnd: start.clone().subtract(1, "day").endOf("day").toDate(),
      };
    }

    if (filter === "thisWeek") {
      const start = now.clone().startOf("week");
      return {
        start: start.toDate(),
        end: nowDate,
        prevStart: start.clone().subtract(1, "week").toDate(),
        prevEnd: start.clone().subtract(1, "week").endOf("week").toDate(),
      };
    }

    if (filter === "thisMonth") {
      const start = now.clone().startOf("month");
      return {
        start: start.toDate(),
        end: nowDate,
        prevStart: start.clone().subtract(1, "month").toDate(),
        prevEnd: start.clone().subtract(1, "month").endOf("month").toDate(),
      };
    }

    return { start: null, end: nowDate, prevStart: null, prevEnd: null };
  };

  const { start, end, prevStart, prevEnd } = getDateBounds();

  const dateFilter = start ? { createdAt: { $gte: start, $lte: end } } : {};
  const prevFilter = !isAllTime && prevStart && prevEnd ? { createdAt: { $gte: prevStart, $lte: prevEnd } } : null;

  const percentage = (current, previous) => {
    if (typeof current !== "number" || typeof previous !== "number") return 0;
    if (previous === 0) return current > 0 ? 100 : 0;
    return (((current - previous) / previous) * 100).toFixed(2);
  };

  const istDate = (field) => ({ $add: [field, IST_OFFSET_MS] });

  const buildTodaySlots = () => {
    const base = now.clone().startOf("day");
    return Array.from({ length: 24 }, (_, hour) => ({
      key: hour,
      label: base.clone().add(hour, "hours").format("h A"),
    }));
  };

  const buildWeekSlots = () => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return days.map((label, idx) => ({ key: idx, label }));
  };

  const buildMonthSlots = () =>
    MONTH_NAMES.slice(0, currentMonth).map((label, idx) => ({ key: idx + 1, label }));

  const buildAllTimeSlots = (minYear) => {
    const slots = [];
    for (let y = minYear; y <= currentYear; y += 1) {
      slots.push({ key: y, label: String(y) });
    }
    return slots;
  };

  const safeAggregate = async (Model, pipeline) => {
    try {
      const result = await Model.aggregate(pipeline);
      return Array.isArray(result) ? result : [];
    } catch (err) {
      console.error(`Aggregation error on ${Model.modelName}:`, err.message);
      return [];
    }
  };

  const matchFor = (Model, range) => {
    const base = range
      ? { createdAt: { $gte: range.start, $lte: range.end } }
      : { createdAt: { $exists: true, $ne: null } };

    if (Model === User) {
      base.isDelete = false;
    }

    return base;
  };

  const aggregateBy = async (Model, operator, normalize = (v) => v, range) => {
    const match = matchFor(Model, range);
    const pipeline = [
      { $match: match },
      {
        $group: {
          _id: { value: { [operator]: istDate("$createdAt") } },
          count: { $sum: 1 },
        },
      },
    ];

    // Only sort for month and year to keep results deterministic
    if (operator === "$month") {
      pipeline.push({ $sort: { "_id.value": 1 } });
    }
    if (operator === "$year") {
      pipeline.push({ $sort: { "_id.value": 1 } });
    }

    const raw = await safeAggregate(Model, pipeline);
    return raw.reduce((acc, { _id, count }) => {
      const value = _id?.value;
      if (typeof value !== "number") return acc;
      acc[normalize(value)] = count;
      return acc;
    }, {});
  };

  let slots = [];
  let studentMap = {};
  let collegeMap = {};

  if (filter === "today") {
    slots = buildTodaySlots();
    studentMap = await aggregateBy(User, "$hour", (v) => v, { start, end });
    collegeMap = await aggregateBy(University, "$hour", (v) => v, { start, end });
  } else if (filter === "thisWeek") {
    slots = buildWeekSlots();
    studentMap = await aggregateBy(User, "$dayOfWeek", (v) => v - 1, { start, end });
    collegeMap = await aggregateBy(University, "$dayOfWeek", (v) => v - 1, { start, end });
  } else if (filter === "thisMonth") {
    slots = buildMonthSlots();
    studentMap = await aggregateBy(User, "$month", (v) => v, { start, end });
    collegeMap = await aggregateBy(University, "$month", (v) => v, { start, end });
  } else {
    studentMap = await aggregateBy(User, "$year", (v) => v, null);
    collegeMap = await aggregateBy(University, "$year", (v) => v, null);

    const allYears = [
      ...new Set([
        ...Object.keys(studentMap).map(Number).filter(Boolean),
        ...Object.keys(collegeMap).map(Number).filter(Boolean),
      ]),
    ];
    const minYear = allYears.length ? Math.min(...allYears) : currentYear;
    slots = buildAllTimeSlots(minYear);
  }

  const studentGraphRaw = slots.map(({ key, label }) => ({
    label,
    students: studentMap[key] || 0,
  }));

  const collegeGraphRaw = slots.map(({ key, label }) => ({
    label,
    colleges: collegeMap[key] || 0,
  }));

  const comparativeTrendGraph = studentGraphRaw.map((s, i) => ({
    label: s.label,
    students: s.students ?? 0,
    colleges: collegeGraphRaw[i]?.colleges ?? 0,
  }));

  let activeCollegeIds = [];
  try {
    activeCollegeIds = await Auth.distinct("collegeName", {
      isActive: true,
      role: { $in: ["college_admin", "college_user"] },
    });
  } catch (err) {
    console.error("Error fetching activeCollegeIds:", err.message);
  }

  const [activeApplications, pendingApplications, studentsRegistered, colleges] =
    await Promise.all([
      Application.countDocuments({ status: "accepted", ...dateFilter }).catch(() => 0),
      Application.countDocuments({ status: "pending", ...dateFilter }).catch(() => 0),
      User.countDocuments({ isDelete: false, ...dateFilter }).catch(() => 0),
      University.countDocuments({ _id: { $in: activeCollegeIds }, ...dateFilter }).catch(() => 0),
    ]);

  let prevActiveApplications = 0;
  let prevPendingApplications = 0;
  let prevStudentsRegistered = 0;
  let prevColleges = 0;

  if (prevFilter) {
    [prevActiveApplications, prevPendingApplications, prevStudentsRegistered, prevColleges] =
      await Promise.all([
        Application.countDocuments({ status: "accepted", ...prevFilter }).catch(() => 0),
        Application.countDocuments({ status: "pending", ...prevFilter }).catch(() => 0),
        User.countDocuments({ isDelete: false, ...prevFilter }).catch(() => 0),
        University.countDocuments({ _id: { $in: activeCollegeIds }, ...prevFilter }).catch(() => 0),
      ]);
  }

  res.json({
    success: true,
    data: {
      summary: {
        activeApplications,
        pendingApplications,
        studentsRegistered,
        colleges,
        scholarships: 0,
        scholarshipsApproved: 0,
        totalFeeCollected: 0,
        loanApplications: 0,
        transactionVolume: 0,
      },
      comparison: isAllTime
        ? null
        : {
            activeApplications: percentage(activeApplications, prevActiveApplications),
            pendingApplications: percentage(pendingApplications, prevPendingApplications),
            studentsRegistered: percentage(studentsRegistered, prevStudentsRegistered),
            colleges: percentage(colleges, prevColleges),
          },
      graphs: {
        studentRegistrations: studentGraphRaw,
        collegesOnboarded: collegeGraphRaw,
        comparativeTrendGraph,
      },
      recentTransactions: [],
    },
  });
};

module.exports = {
  dashboardDetails,
};
