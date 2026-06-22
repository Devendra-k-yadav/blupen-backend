const jwttoken = require("jsonwebtoken");
const { errorHandler } = require("../utils/utils");
const authModel = require("../model/auth");
const LoginTrack = require("../model/loginTrack.model");

module.exports.authMiddleware = async (req, res, next) => {
  const authorization = req.headers.authorization;
  const jwt = authorization && authorization.split(" ")[1] || req.cookies.jwt;


  if (!jwt) {
    return res.status(409).json({ error: "Please login first" });
  } else {
    try {
      const deCodeToken = await jwttoken.verify(jwt, process.env.JWT_SECRET);

      console.log("trigger");
      if (deCodeToken?.mobileNumber) {
        req.user = {
          mobileNumber: deCodeToken?.mobileNumber,
          userId: deCodeToken?.userId,
          userName: deCodeToken?.userName,
        };
      }

      next();
    } catch (error) {
      console.log(error.message);

      return res.status(409).json({ error: "Please login" });
    }
  }
};

module.exports.customerMiddleware = async (req, res, next) => {
  try {
    const { authSession, superadminauthSession } = req.cookies;
    const origin = req.headers.origin || req.headers.referer;
    const useragent = req.headers["user-agent"];
    let decodeToken;

    const isCollegeAdminApp = (origin && (
      origin.includes("http://localhost:5172") || 
      origin.includes("https://collageadmin.blupen.in") || 
      origin.includes("https://testcollegeadmin.blupen.in")
    )) || (useragent && useragent.includes("college_admin"));

    const isSuperAdminApp = (origin && (
      origin.includes("https://superadmin.blupen.in") ||  // Fixed typo
      origin.includes("https://collegeadmin.blupen.in") ||
      origin.includes("https://testsuperadmin.blupen.in") ||
      origin.includes("http://localhost:5173") || 
      origin.includes("http://192.168.1.39:3001")
    ));

    console.log({
      useragent,
      isCollegeAdminApp,
      isSuperAdminApp,
      origin,
      referer: req.headers.referer,
      authSession: !!authSession,
      superadminauthSession: !!superadminauthSession
    });

    // Postman/API Testing
    if (useragent && useragent.includes("PostmanRuntime")) {
      if (!authSession && !superadminauthSession) {
        return errorHandler(res, "No authentication session found", 401);
      }

      if (authSession) {
        try {
          decodeToken = await jwttoken.verify(authSession, process.env.JWT_SECRET);
          if (!decodeToken) {
            return errorHandler(res, "Invalid token", 401);
          }

          req.user = {
            userId: decodeToken.userId,
            role: decodeToken.role,
            userName: decodeToken.userName,
            collegeId: decodeToken.collegeId,
          };

          return next();
        } catch (tokenError) {
          console.error("authSession verification failed:", tokenError.message);
        }
      }

      if (superadminauthSession) {
        decodeToken = await jwttoken.verify(superadminauthSession, process.env.JWT_SECRET);
        if (!decodeToken) {
          return errorHandler(res, "Invalid token", 401);
        }

        req.user = {
          userId: decodeToken.userId,
          role: decodeToken.role,
          userName: decodeToken.userName,
        };

        return next();
      }

      return errorHandler(res, "All provided tokens are invalid", 401);
    }
    // Super Admin App
    else if (isSuperAdminApp) {
      console.log(superadminauthSession, isSuperAdminApp, "Inside Middleware");
      if (!superadminauthSession) {
        return errorHandler(res, "No authentication session found for super admin", 401);
      }

      decodeToken = await jwttoken.verify(superadminauthSession, process.env.JWT_SECRET);

      if (!decodeToken || (decodeToken.role !== "superadmin" && decodeToken.role !== "admin")) {
        return errorHandler(res, "Invalid superadmin token", 401);
      }

      req.user = {
        userId: decodeToken.userId,
        role: decodeToken.role,
      };

      return next();
    }
    // College Admin App
    else if (isCollegeAdminApp) {
      if (!authSession) {
        return errorHandler(res, "No authentication session found for college admin", 401);
      }

      decodeToken = await jwttoken.verify(authSession, process.env.JWT_SECRET);

      if (!decodeToken) {
        return errorHandler(res, "Invalid token", 401);
      }

      req.user = {
        userId: decodeToken.userId,
        role: decodeToken.role,
        collegeId: decodeToken.collegeId,
      };

      return next();
    }
    // **FIX: Check for valid tokens even if origin is not detected**
    else if (authSession || superadminauthSession) {
      // Try superadmin token first
      if (superadminauthSession) {
        try {
          decodeToken = await jwttoken.verify(superadminauthSession, process.env.JWT_SECRET);
          if (decodeToken) {
            req.user = {
              userId: decodeToken.userId,
              role: decodeToken.role,
              userName: decodeToken.userName,
            };
            return next();
          }
        } catch (error) {
          console.error("superadminauthSession verification failed:", error.message);
        }
      }

      // Try regular auth token
      if (authSession) {
        try {
          decodeToken = await jwttoken.verify(authSession, process.env.JWT_SECRET);
          if (decodeToken) {
            req.user = {
              userId: decodeToken.userId,
              role: decodeToken.role,
              userName: decodeToken.userName,
              collegeId: decodeToken.collegeId,
            };
            return next();
          }
        } catch (error) {
          console.error("authSession verification failed:", error.message);
        }
      }

      return errorHandler(res, "Invalid authentication token", 401);
    }
    // No valid origin or missing authentication
    else {
      return errorHandler(res, "Unauthorized access - No authentication found", 401);
    }
  } catch (error) {
    console.error("Middleware error:", error);
    if (error.name === "JsonWebTokenError") {
      return errorHandler(res, "Invalid token", 401);
    } else if (error.name === "TokenExpiredError") {
      return errorHandler(res, "Session expired, please login again", 401);
    }
    return errorHandler(res, error.message || "Authentication error", 500);
  }
};

module.exports.loginMiddleware = (req, res, next) => {
  const startTime = Date.now();

  res.on("finish", async () => {
    try {
      const { email } = req.body;
      const ip = req.ip;
      const device = req.headers["user-agent"];
      const status =
        res.statusCode >= 200 && res.statusCode < 300 ? "success" : "failed";

      let reason;
      try {
        const responseBody = JSON.parse(
          res.get("Content-Type")?.includes("json") ? res._getData() : "{}"
        );
        reason = responseBody.message || "";
      } catch {
        reason = "";
      }

      const user = await authModel.findOne({ email });

      // await LoginTrack.create({
      //   email,
      //   role: user?.role,
      //   userId: user?._id,
      //   ip,
      //   device,
      //   status,
      //   reason,
      //   loginTime: new Date(startTime),
      // });
    } catch (error) {
      console.error("Login tracking error:", error);
    }
  });

  next();
};
