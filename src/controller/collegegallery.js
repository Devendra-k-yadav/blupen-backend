const CollegeEvents = require("../model/collegeevents");
const mongoose = require("mongoose");
const { successHandler, errorHandler } = require("../utils/utils");
const commonHelper = require("../helper/commonHelper");

// CREATE - Add a new college event
const createEvent = async (req, res, next) => {
  try {
    const { eventName, eventdescription, eventDate, eventImage } = req.body;

    const { collegeId } = req.user;

    if (!mongoose.Types.ObjectId.isValid(collegeId)) {
      return errorHandler(res, "Invalid college ID format");
    }

    const newEvent = new CollegeEvents({
      collegeId,
      eventName,
      eventdescription,
      eventDate,
      eventImage,
    });

    const savedEvent = await newEvent.save();

    return successHandler(res, savedEvent, "Event created successfully", 201);
  } catch (error) {
    next(error);
  }
};

const getAllEvents = async (req, res, next) => {
  try {
    const { collegeId } = req.user || req.body;
    const { searchQuery = "", page = 1, pagesize = 10 } = req.body;
    const query = {
      collegeId: collegeId,
      eventName: { $regex: searchQuery, $options: "i" }, 
    };

    
    const options = {
      page: parseInt(page),
      pagesize: parseInt(pagesize),
      select: "eventName eventdescription eventDate eventImage",
    };

    // const events = await CollegeEvents.find({ collegeId: collegeId }).select(
    //   "eventName eventdescription eventDate eventImage"
    // );
    const result = await commonHelper.find(CollegeEvents, query, options);

    const pagination = {
      currentPage: result.currentPage,
      pageSize: result.pagesize,
      totalItems: result.totalData,
      totalPages: result.totalPages,
    };

    return successHandler(res, result?.data, "Data Fetched Successfully", 200, "Success", pagination);
  } catch (error) {
    next(error);
  }
};

// exports.getEventsByCollege = async (req, res) => {
//   try {
//     const { collegeId } = req.params;

//     if (!mongoose.Types.ObjectId.isValid(collegeId)) {
//       return res
//         .status(400)
//         .json({ success: false, message: "Invalid college ID format" });
//     }

//     const events = await CollegeEvents.find({ collegeId }).sort({
//       eventDate: -1,
//     });

//     res.status(200).json({
//       success: true,
//       count: events.length,
//       data: events,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: error.message || "Error retrieving events",
//     });
//   }
// };

// exports.getEventById = async (req, res) => {
//   try {
//     const { id } = req.params;

//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res
//         .status(400)
//         .json({ success: false, message: "Invalid event ID format" });
//     }

//     const event = await CollegeEvents.findById(id).populate(
//       "collegeId",
//       "name location"
//     );

//     if (!event) {
//       return res.status(404).json({
//         success: false,
//         message: "Event not found",
//       });
//     }

//     res.status(200).json({
//       success: true,
//       data: event,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: error.message || "Error retrieving event",
//     });
//   }
// };

// exports.updateEvent = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { collegeId, eventName, eventdescription, eventDate, eventImage } =
//       req.body;

//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res
//         .status(400)
//         .json({ success: false, message: "Invalid event ID format" });
//     }

//     if (collegeId && !mongoose.Types.ObjectId.isValid(collegeId)) {
//       return res
//         .status(400)
//         .json({ success: false, message: "Invalid college ID format" });
//     }

//     const updatedEvent = await CollegeEvents.findByIdAndUpdate(
//       id,
//       {
//         collegeId,
//         eventName,
//         eventdescription,
//         eventDate,
//         eventImage,
//       },
//       { new: true, runValidators: true }
//     );

//     if (!updatedEvent) {
//       return res.status(404).json({
//         success: false,
//         message: "Event not found",
//       });
//     }

//     res.status(200).json({
//       success: true,
//       data: updatedEvent,
//       message: "Event updated successfully",
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: error.message || "Error updating event",
//     });
//   }
// };

// DELETE - Delete an event
const deleteEvent = async (req, res) => {
  try {
    const { eventId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid event ID format" });
    }

    const deletedEvent = await CollegeEvents.findByIdAndDelete({_id:eventId});

    if (!deletedEvent) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Error deleting event",
    });
  }
};

// exports.getUpcomingEvents = async (req, res) => {
//   try {
//     const currentDate = new Date();

//     const events = await CollegeEvents.find({
//       eventDate: { $gte: currentDate },
//     })
//       .sort({ eventDate: 1 })
//       .populate("collegeId", "name location");

//     res.status(200).json({
//       success: true,
//       count: events.length,
//       data: events,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: error.message || "Error retrieving upcoming events",
//     });
//   }
// };

// // READ - Get events by type
// exports.getEventsByType = async (req, res) => {
//   try {
//     const { eventName } = req.params;

//     const events = await CollegeEvents.find({ eventName }).sort({
//       eventDate: -1,
//     });

//     res.status(200).json({
//       success: true,
//       count: events.length,
//       data: events,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: error.message || "Error retrieving events",
//     });
//   }
// };

module.exports = {
  createEvent,
  getAllEvents,
  deleteEvent
};
