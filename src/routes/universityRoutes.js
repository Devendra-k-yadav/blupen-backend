// routes/universityRoutes.js
const express = require('express');
const router = express.Router();
const { createManyUniversities } = require('../controller/universityController');

// Route to insert many universities
router.post('/insertmany', createManyUniversities);

module.exports = router;
