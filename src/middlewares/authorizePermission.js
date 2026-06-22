const authorizePermission = (...requiredPermissions) => {
  return (req, res, next) => {
    const user = req.user;

    if (user.role === "super_admin") return next();

    if (user.role === "college_super_admin") return next();

    if (user.role === "admin") {
      const assigned = user.permissions || [];

      const hasPermission = requiredPermissions.some((perm) => assigned.includes(perm));

      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          message: "Forbidden: You do not have permission for this action",
        });
      }

      return next();
    }

    if (user.role === "super_admin") {
      const assigned = user.permissions || [];

      const hasPermission = requiredPermissions.some((perm) => assigned.includes(perm));

      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          message: "Forbidden: You do not have permission for this action",
        });
      }

      return next();
    }

    return res.status(403).json({
      success: false,
      message: "Forbidden: You are not authorized to access this resource",
    });
  };
};

module.exports = authorizePermission;
