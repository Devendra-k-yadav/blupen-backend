const { dbConnect } = require("./database/mongodbConnection");
const vaultInit = require("./src/config/valultConfig");
const loadEnv = require("./src/config/loadEnv");

const startServer = async () => {
  // 1️⃣ Load secrets & env
  await vaultInit();
  loadEnv();

  const PORT = process.env.PORT || 3001;

  if (!process.env.DB_URL) throw new Error("DB_URL is missing in environment");

  // 2️⃣ Connect to DB
  await dbConnect();

  // 3️⃣ Init Express
  const express = require("express");
  const cors = require("cors");
  const corsOptions = require("./src/config/corsConfig");
  const { globalerrohandler } = require("./src/utils/utils");
  const { initializeMiddleware } = require("./middleware");
  const { configureRoutes } = require("./routes");

  const app = express();

  // 4️⃣ CORS — must be before everything
  app.use(cors(corsOptions));
  app.options("*", cors(corsOptions));

  // 5️⃣ Middleware & Routes
  initializeMiddleware(app);
  configureRoutes(app);

  // 6️⃣ Global Error Handler
  app.use(globalerrohandler);

  // 7️⃣ Start Server
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
};

startServer().catch((err) => {
  console.error("❌ Server startup failed:", err.message);
  process.exit(1);
});