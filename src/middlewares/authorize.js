function authorize(...allowedRoles) {
  return (req, res, next) => {
    console.log(allowedRoles,req.user.role,"roles Data")
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied" });
    }
    next();
  };
}

module.exports = { authorize };