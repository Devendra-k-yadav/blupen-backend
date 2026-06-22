const express = require("express");

const eventcontroller = require("../../controller/collegegallery");
const { customerMiddleware } = require("../../middlewares/authMiddleware");

const router = express.Router();

router.post("/create-event", customerMiddleware, eventcontroller.createEvent);
router.post("/get-allevents", customerMiddleware, eventcontroller.getAllEvents);
router.post("/delete-event", customerMiddleware, eventcontroller.deleteEvent);

module.exports = router;
