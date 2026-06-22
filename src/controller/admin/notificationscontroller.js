const notificationdetails = require("../../model/notifications");
const { successHandler } = require("../../utils/utils");
const Course = require("../../model/branchdetails");
const { sendNotification } = require("../../helper/firebaseHelper");
const StudentAdmission = require("../../model/profileinfo");

const createNotification = async (req, res) => {
  try {
    const { isallowemailNotification, isallowpushNotification } = req.body;
    const { userId, collegeId } = req.user;
    const notificationData = {
      userId,
      collegeId,
      type,
      title,
      message,
      isallowemailNotification,
      isallowpushNotification,
    };
    const notification = new notificationdetails(notificationData);
    await notification.save();
    successHandler(res, notification);
  } catch (error) {
    console.error("Error creating notification:", error);
    return { success: false, error: error.message };
  }
};

const getSystemNotification = async (req, res, next) => {
  try {
    const { userId, collegeId } = req.user;

    console.log(userId, collegeId);

    const systemnotificationsDetails = await notificationdetails
      .findOne({
        userId: userId,
        collegeId: collegeId,
      })
      .select("newsandupdates tipsandtutorials comments reminders");

    successHandler(res, systemnotificationsDetails);
  } catch (error) {
    next(error);
  }
};

const updateNotification = async (req, res) => {
  try {
    const {
      notificationId,
      isallowemailNotification,
      isallowpushNotification,
      tipsandtutorials,
      newsandupdates,
      comments,
      reminders,
    } = req.body;
    const { userId, collegeId } = req.user;
    const updatedNotification = await notificationdetails.findByIdAndUpdate(
      notificationId,
      {
        userId,
        collegeId,
        isallowemailNotification,
        isallowpushNotification,
        tipsandtutorials,
        newsandupdates,
        comments,
        reminders,
      },
      { new: true } // This option returns the updated document
    );

    if (!updatedNotification) {
      return res
        .status(404)
        .json({ success: false, message: "Notification not found" });
    }
    return successHandler(res, updatedNotification);
  } catch (error) {
    console.error("Error creating notification:", error);
    return { success: false, error: error.message };
  }
};

const branchNotification = async (req, res, next) => {
  try {
    const { courseId, branchId, collegeUserId } = req.body;
    const { userId } = req.user;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    // Check if course exists and has zero seats
    const course = await Course.findById(branchId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    if (course.availableSeats > 0) {
      return res.status(400).json({
        success: false,
        message: "Seats are already available for this course",
        availableSeats: course.availableSeats,
      });
    }

    // Check if user already has a pending notification for this course
    const existingNotification = await notificationdetails.findOne({
      userId,
      courseId,
      type: "seatAvailability",
      isRead: false,
    });

    if (existingNotification) {
      return res.status(200).json({
        success: true,
        message:
          "You are already subscribed to seat availability notifications for this course",
      });
    }

    // Create new notification request
    const notification = new notificationdetails({
      userId,
      courseId,
      branchId: branchId,
      collegeId: collegeUserId,
      type: "seatAvailability",
      title: "Seat Availability Notification",
      description: "You will be notified when seats become available",
      message: "Waiting for seats to become available",
      isRead: false,
    });

    await notification.save();

    const user = await StudentAdmission.findOne({
      userId: userId,
    });

    if (user && user.fcmToken) {
      const notificationTitle = "Seat Availability Notification";
      const notificationBody =
        "We will notify you once seats are available in your selected course.";

      await sendNotification(
        user.fcmToken,
        notificationTitle,
        notificationBody
      );
    }

    return res.status(201).json({
      success: true,
      message: "You will be notified when seats become available",
      notification: notification,
    });
  } catch (error) {
    next(error);
  }
};

const createnotify = async (notificationData) => {
  try {
    const notificationPayload = {
      userId: notificationData.userId,
      collegeId: notificationData.collegeId,
      courseId: notificationData.courseId,
      branchId: notificationData.branchId,
      type: notificationData.type,
      title: notificationData.title,
      description: notificationData.description,

      isallowemailNotification: options.emailNotification || false,
      isallowpushNotification: options.pushNotification || false,
      newsandupdates: options.newsAndUpdates || false,
      tipsandtutorials: options.tipsAndTutorials || false,
      comments: options.comments || false,
      reminders: options.reminders || false,

      // Optional message
      message: options.message || "",

      // Default read status
      isRead: false,
    };
    const newNotification = new notificationdetails(notificationPayload);
    const savedNotification = await newNotification.save();

    return savedNotification;
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createNotification,
  updateNotification,
  getSystemNotification,
  branchNotification,
  createnotify
};
