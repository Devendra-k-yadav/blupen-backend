const authorizeRole = (...allowedRoles) => {
  return (req, res, next) => {
    const userRole = req.user.role;

    const hasRole = allowedRoles.includes(userRole);

    if (!hasRole) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You do not have the required role",
      });
    }

    next();
  };
};

module.exports = authorizeRole;
