const _ = require("lodash");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const { User } = require("../../model/user");
const { College } = require("../../model/college");
const { CollegeAccess } = require("../../model/collegeAccess");
const generateCustomId = require("../../utils/idGenerator.util");

const startDbSession = async () => {
  if (process.env.NODE_ENV === "production") {
    const session = await mongoose.startSession();
    session.startTransaction();
    return session;
  }
  return null;
};

const registerUserWithCollege = async (req, res) => {
  const session = await startDbSession();

  try {
    const { email, phone } = req.otpSession;
    const { name, password, collegeName, collegeCode } = req.body;
    const filter = email ? { email } : { phone };

    const existingCollege = await College.findOne({ code: collegeCode })
      .session(session || null);

    if (existingCollege) {
      if (session) {
        await session.abortTransaction();
        session.endSession();
      }

      return res.status(400).json({
        success: false,
        message: "College already exists with the provided code.",
      });
    }

    const existingUser = await User.findOne(filter).session(session || null);

    if (existingUser) {
      if (session) {
        await session.abortTransaction();
        session.endSession();
      }

      return res.status(400).json({
        success: false,
        message: "Email or phone already registered.",
      });
    }

    const userId = await generateCustomId({
      type: "collegeSuperAdmin",
      prefix: "CSA",
    });

    const hashedPassword = await bcrypt.hash(password, 10);

    let newUser = await User.create(
      [
        {
          ...filter,
          userId,
          name,
          password: hashedPassword,
        },
      ],
      session ? { session } : {},
    );

    const college = await College.create(
      [
        {
          name: collegeName,
          code: collegeCode,
          createdBy: newUser[0]._id,
        },
      ],
      session ? { session } : {},
    );

    await CollegeAccess.create(
      [
        {
          userId: newUser[0]._id,
          collegeId: college[0]._id,
          role: "owner",
          permissions: [],
          assignedBy: newUser[0]._id,
        },
      ],
      session ? { session } : {},
    );

    if (session) {
      await session.commitTransaction();
      session.endSession();
    }

    const userDoc = newUser[0];

    const accessToken = userDoc.generateAccessToken();
    const refreshToken = await userDoc.generateRefreshToken();

    const responseUser = _.pick(userDoc.toObject(), [
      "_id",
      "name",
      "email",
      "phone",
      "role",
    ]);

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    const collegeDoc = college[0];

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        user: responseUser,
        college: {
          _id: collegeDoc._id,
          name: collegeDoc.name,
          code: collegeDoc.code,
          isActive: collegeDoc.isActive,
        },
        collegeRole: "owner",
      },
      accessToken,
    });
  } catch (error) {
    if (session) {
      await session.abortTransaction();
      session.endSession();
    }
    throw error;
  }
};

// const registerUserWithCollege = async (req, res) => {
//   const session = await mongoose.startSession();
//   session.startTransaction();

//   try {
//     const { email, phone } = req.otpSession;
//     const { name, password, collegeName, collegeCode } = req.body;
//     const filter = email ? { email } : { phone };

//     const existingCollege = await College.findOne({ code: collegeCode }).session(session);
//     if (existingCollege) {
//       await session.abortTransaction();
//       session.endSession();

//       return res.status(400).json({ success: false, message: "College already exists with the provided code." });
//     }

//     const existingUser = await User.findOne(filter).session(session);
//     if (existingUser) {
//       await session.abortTransaction();
//       session.endSession();

//       return res.status(400).json({ success: false, message: "Email or phone already registered." });
//     }

//     const userId = await generateCustomId({ type: "collegeSuperAdmin", prefix: "CSA" });

//     const hashedPassword = await bcrypt.hash(password, 10);

//     let newUser = await User.create(
//       [
//         {
//           ...filter,
//           userId,
//           name,
//           password: hashedPassword,
//         },
//       ],
//       { session },
//     );

//     const college = await College.create(
//       [{ name: collegeName, code: collegeCode, createdBy: newUser[0]._id }],
//       { session },
//     );

//     await CollegeAccess.create(
//       [
//         {
//           userId: newUser[0]._id,
//           collegeId: college[0]._id,
//           role: "owner",
//           permissions: [],
//           assignedBy: newUser[0]._id,
//         },
//       ],
//       { session },
//     );

//     await session.commitTransaction();
//     session.endSession();

//     const userDoc = newUser[0];

//     const accessToken = userDoc.generateAccessToken();
//     const refreshToken = await userDoc.generateRefreshToken();
  
//     const responseUser = _.pick(userDoc.toObject(), [
//       "_id",
//       "name",
//       "email",
//       "phone",
//       "role",
//     ]);

//     res.cookie("refreshToken", refreshToken, {
//       httpOnly: true,
//       secure: true,
//       sameSite: "none",
//       maxAge: 7 * 24 * 60 * 60 * 1000,
//     });

//     const collegeDoc = college[0];

//     res.status(201).json({
//       success: true,
//       message: "User registered successfully",
//       data: {
//         user: responseUser,
//         college: {
//           _id: collegeDoc._id,
//           name: collegeDoc.name,
//           code: collegeDoc.code,
//           isActive: collegeDoc.isActive,
//         },
//         collegeRole: "owner",
//       },
//       accessToken,
//     });
//   } catch (error) {
//     await session.abortTransaction();
//     session.endSession();

//     throw error;
//   }
// };

const getMyProfile = async (req, res) => {
  const { id: userId } = req.user;

  const user = await User.findById(userId).select("-password").lean();
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  
  const access = await CollegeAccess.findOne({ userId, isActive: true }).lean();

  let college = null;

  if (access) {
    college = await College.findOne({ _id: access.collegeId, isDeleted: false }).lean();
  }

  const response = {
    user,
    college: college
      ? {
          _id: college._id,
          name: college.name,
          code: college.code,
          status: college.status,
        }
      : null,
    collegeRole: access?.role || null,
  };

  res.json({ success: true, data: response });
};

module.exports = {
  getMyProfile,
  registerUserWithCollege,
};
