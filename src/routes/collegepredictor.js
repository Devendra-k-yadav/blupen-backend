const express = require("express")
const prediction = require("../controller/collegeprediction")

const router = express.Router()

router.post("/college-prediction",prediction.predictColleges)
router.post("/college-courses",prediction.collegecourses)
router.post("/entrance-exams",prediction.entranceExam1)
router.post("/predict-exams",prediction.predictcollege)
router.post("/college-states",prediction.statesData)

module.exports = router