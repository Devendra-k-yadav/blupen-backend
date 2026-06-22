const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5172",
  "https://collageadmin.blupen.in",
  "https://testcollegeadmin.blupen.in",
  "https://testsuperadmin.blupen.in",
  "https://fhjzc7s1-3011.inc1.devtunnels.ms"
];

const corsOptions = {
  origin: function (origin, callback) {
    console.log("🌐 Origin:", origin);

    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log("❌ Blocked by CORS:", origin);
      callback(new Error("Not allowed by CORS"));
    }
  },

  credentials: true,

  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "x-api-key",
    "device-type",
    "Accept",
    "Origin",
    "authtoken",
    "ngrok-skip-browser-warning",
  ],

  exposedHeaders: ["Content-Type", "Authorization"],
};

module.exports = corsOptions;
