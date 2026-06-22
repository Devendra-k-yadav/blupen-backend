const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const express = require("express");
const customFormat = ':date[clf] :method :url :status :res[content-length] - :response-time ms';


const initializeMiddleware = (app) => {
  app.use(express.json({ limit: "10mb" }));
  
  // ✅ Only parse urlencoded for non-multipart requests
  app.use((req, res, next) => {
    const contentType = req.headers["content-type"] || "";
    if (contentType.includes("multipart/form-data")) {
      return next(); // ⏭️ Skip urlencoded parsing, let multer handle it
    }
    express.urlencoded({ extended: true })(req, res, next);
  });

  app.use(cookieParser());
  app.use(morgan(customFormat));
  
  app.use((req, res, next) => {
    next();
  });
};

module.exports = { initializeMiddleware };
