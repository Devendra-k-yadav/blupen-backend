const cors = require("cors");

const allowedHosts = [
  "http://localhost:5172",
  "127.0.0.1",
  "https://collageadmin.blupen.in/",
  "collageadmin.blupen.in",
  "testsuperadmin.blupen.in",
  "https://phvkvzxs-3001.inc1.devtunnels.ms/",
  "https://testcollegeadmin.blupen.in",
  "https://testsuperadmin.blupen.in",
  "http://localhost:5172",
  "http://localhost:3011",
  "testcollegeadmin.blupen.in",
  "phvkvzxs-3001.inc1.devtunnels.ms",
  "https://unhatched-nongeologically-gerry.ngrok-free.dev"
];

const protectedCors = cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // mobile apps, postman, etc.

    try {
      const url = new URL(origin);
      if (allowedHosts.includes(url.hostname)) {
        return callback(null, true);
      }
    } catch (err) {
      // invalid origin
    }

    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
});

module.exports = { protectedCors };
