const { faker } = require('@faker-js/faker');
const mongoose = require('mongoose');
const { Category, Video, Section, Course, Review } = require('../model/videocourse'); // Update path

// List of video URLs
const videoUrls = [
  "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
  "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
  "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
  "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
  "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
  "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
  "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
  "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
  "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4"
];

const createDummyData = async (req, res) => {
  try {
    await Promise.all([
      Category.deleteMany(),
      Course.deleteMany(),
      Section.deleteMany(),
      Video.deleteMany(),
      Review.deleteMany(),
    ]);

    const categories = await Category.insertMany([
      { name: 'Programming', description: 'Programming related courses' },
      { name: 'Design', description: 'Design related courses' },
      { name: 'Business', description: 'Business related courses' },
      { name: 'Other', description: 'Other categories' },
    ]);

    const learningOutcomes = Array.from({ length: faker.number.int({ min: 3, max: 6 }) }, () => faker.lorem.sentence());

    // Create Courses
    const courses = [];
    for (let i = 0; i < 10; i++) {
      const isPaid = faker.datatype.boolean();
      const course = new Course({
        title: faker.lorem.words(3),
        description: faker.lorem.paragraph(),
        price: isPaid ? faker.number.float({ min: 10, max: 200, precision: 0.01 }) : 0,
        discount: faker.number.int({ min: 0, max: 50 }),
        isPaid,
        instructor: "67af582eef26ec07d8533808",
        category: categories[Math.floor(Math.random() * categories.length)]._id,
        thumbnail: faker.image.urlPicsumPhotos(),
        enrolledStudents: Array.from({ length: faker.number.int({ min: 0, max: 10 }) }, 
          () => new mongoose.Types.ObjectId()),
        learningOutcomes
      });
      await course.save();
      courses.push(course);
    }

    // Create Sections and Videos
    for (const course of courses) {
      const sections = [];
      let previewVideoId = null;
      
      // Create Sections
      for (let i = 0; i < faker.number.int({ min: 3, max: 5 }); i++) {
        const section = new Section({
          title: `Section ${i + 1}: ${faker.lorem.words(2)}`,
          course: course._id,
          order: i + 1,
        });

        // Create Videos
        const videos = [];
        for (let j = 0; j < faker.number.int({ min: 3, max: 6 }); j++) {
          const isPreview = !previewVideoId && j === 0;

          // Randomly pick a video URL from the list
          const videoUrl = videoUrls[Math.floor(Math.random() * videoUrls.length)];

          const video = new Video({
            title: `Video ${j + 1}: ${faker.lorem.words(3)}`,
            description: faker.lorem.sentence(),
            duration: faker.number.int({ min: 300, max: 1800 }),
            fileUrl: videoUrl,
            isPreview,
            course: course._id,
            section: section._id,
            order: j + 1,
          });
          
          if (isPreview) {
            previewVideoId = video._id;
            course.previewVideo = previewVideoId;
          }
          
          await video.save();
          videos.push(video._id);
        }

        section.videos = videos;
        await section.save();
        sections.push(section._id);
      }

      // Update Course
      course.sections = sections;
      await course.save();
    }

    // Create Reviews
    for (const course of courses) {
      const reviews = [];
      for (let i = 0; i < faker.number.int({ min: 0, max: 5 }); i++) {
        const review = new Review({
          user: new mongoose.Types.ObjectId(), // Replace with real user IDs
          rating: faker.number.int({ min: 1, max: 5 }),
          comment: faker.lorem.sentences(2),
          course: course._id,
        });
        await review.save();
        reviews.push(review);
      }

      // Update average rating
      if (reviews.length > 0) {
        const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
        course.averageRating = Math.round(avg * 10) / 10;
        await course.save();
      }
    }

    return res.status(200).json({
      data: "Data inserted successfully"
    });
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

module.exports = { createDummyData };
