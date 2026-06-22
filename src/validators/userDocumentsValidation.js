const validateRequiredDocuments = (requiredFields) => {
  return (req, res, next) => {
    // Check if we have either files or body data
    const hasFiles = req.files && Object.keys(req.files).length > 0;
    const hasBody = req.body && Object.keys(req.body).length > 0;

    if (!hasFiles && !hasBody) {
      return res.status(400).json({
        success: false,
        message: "No files or document URLs provided",
      });
    }

    const missingFields = [];

    requiredFields.forEach((field) => {
      // Check if field exists as a file
      const hasFile = req.files?.[field] && req.files[field].length > 0;
      
      // Check if field exists as a URL string in body
      const hasUrl = req.body?.[field] && 
                     typeof req.body[field] === 'string' && 
                     req.body[field].trim() !== '';

      // Field is valid if it exists either as file or URL
      if (!hasFile && !hasUrl) {
        missingFields.push(field);
      }
    });

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required documents: ${missingFields.join(", ")}`,
        missingFields: missingFields,
      });
    }

    next();
  };
};

module.exports = { validateRequiredDocuments };