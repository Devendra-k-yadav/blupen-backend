const handlePagination = (req, res, next) => {
  const { page = 1, pageSize = 10 } = req.body;

  const skip = (page - 1) * pageSize;

  req.pagination = {
    page,
    pageSize,
    skip,
  };

  next();
};

module.exports = {handlePagination}