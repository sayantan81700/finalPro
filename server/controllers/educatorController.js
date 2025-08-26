import { clerkClient } from "@clerk/express";
import Course from "../models/Course.js";
import { v2 as cloudinary } from "cloudinary";
import { Purchase } from "../models/Purchase.js";
import User from "../models/User.js";
import Assignment from "../models/Assignment.js";

//Update role to educator
export const updateRoleToEducator = async (req, res) => {
  try {
    const userId = req.auth.userId;

    await clerkClient.users.updateUserMetadata(userId, {
      publicMetadata: {
        role: "educator",
      },
    });
    res.json({ success: true, message: "You can publish a course now" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

//Add New Course
export const addCourse = async (req, res) => {
  try {
    console.log("req.files:", req.files); // Debug log
    console.log("req.body:", req.body); // Debug log
    const { courseData } = req.body;
    const imageFile = req.files && req.files.image ? req.files.image[0] : null;
    const educatorId = req.auth.userId;

    if (!imageFile) {
      return res.json({ success: false, message: "Thumbnail Not Attached" });
    }

    const parsedCourseData = await JSON.parse(courseData);
    parsedCourseData.educator = educatorId;

    // Upload the image to Cloudinary first
    const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
      resource_type: "auto",
    });

    // Create the course first (without assignments)
    const newCourse = await Course.create({
      ...parsedCourseData,
      courseThumbnail: imageUpload.secure_url,
      assignments: [],
    });

    // Now create assignments with the new course's _id
    const assignmentPromises = parsedCourseData.assignments.map(
      async (assignment, index) => {
        const assignmentFile = req.files[`assignmentFile${index}`];
        let filePath = null;
        if (assignmentFile) {
          const uploadResult = await cloudinary.uploader.upload(
            assignmentFile[0].path,
            {
              resource_type: "auto",
            }
          );
          filePath = uploadResult.secure_url;
        }
        const newAssignment = await Assignment.create({
          courseId: newCourse._id,
          courseTitle: parsedCourseData.courseTitle,
          title: assignment.title,
          description: assignment.description,
          educator: educatorId,
          filePath,
        });
        return newAssignment._id;
      }
    );
    const assignmentIds = await Promise.all(assignmentPromises);

    // Update the course with the assignment references
    newCourse.assignments = assignmentIds;
    await newCourse.save();

    res.json({ success: true, message: "Course Added" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

//Get Educator Courses

export const getEducatorCourses = async (req, res) => {
  try {
    const educator = req.auth.userId;
    const courses = await Course.find({ educator });
    res.json({ success: true, courses });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

//Educator Dashboard Data

export const educatorDashboardData = async (req, res) => {
  try {
    const educator = req.auth.userId;
    const courses = await Course.find({ educator });
    const totalCourses = courses.length;

    const courseIds = courses.map((course) => course._id);

    //calculate earnings
    const purchases = await Purchase.find({
      courseId: { $in: courseIds },
      status: "completed",
    });

    const totalEarnings = purchases.reduce(
      (sum, purchase) => sum + purchase.amount,
      0
    );

    //collect student
    const enrolledStudentsData = [];
    for (const course of courses) {
      const students = await User.find(
        {
          _id: { $in: course.enrolledStudents },
        },
        "name imageUrl"
      );
      students.forEach((student) => {
        enrolledStudentsData.push({
          courseTitle: course.courseTitle,
          student,
        });
      });
    }
    res.json({
      success: true,
      dashboardData: { totalEarnings, enrolledStudentsData, totalCourses },
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

//student purchased data

export const getEnrolledStudentsData = async (req, res) => {
  try {
    const educator = req.auth.userId;
    const courses = await Course.find({ educator });
    const courseIds = courses.map((course) => course._id);

    const purchases = await Purchase.find({
      courseId: { $in: courseIds },
      status: "completed",
    })
      .populate("userId", "name imageUrl")
      .populate("courseId", "courseTitle");

    const enrolledStudents = purchases.map((purchase) => ({
      student: purchase.userId,
      courseTitle: purchase.courseId.courseTitle,
      purchaseDate: purchase.createdAt,
    }));

    res.json({ success: true, enrolledStudents });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Get all assignments for an educator
export const getAssignments = async (req, res) => {
  try {
    const educator = req.auth.userId;
    const assignments = await Assignment.find({ educator })
      .populate("submissions.student", "name imageUrl")
      .sort({ createdAt: -1 });

    res.json({ success: true, assignments });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Create a new assignment
export const createAssignment = async (req, res) => {
  try {
    const { courseId, courseTitle, title, description } = req.body;
    const educator = req.auth.userId;

    const assignment = new Assignment({
      courseId,
      courseTitle,
      title,
      description,
      educator,
    });

    await assignment.save();
    res.json({ success: true, assignment });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Update assignment submission status
export const updateAssignmentStatus = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { submissionId, status, grade, feedback } = req.body;
    const educator = req.auth.userId;

    const assignment = await Assignment.findOne({
      _id: assignmentId,
      educator,
    });

    if (!assignment) {
      return res.json({ success: false, message: "Assignment not found" });
    }

    const submission = assignment.submissions.id(submissionId);
    if (!submission) {
      return res.json({ success: false, message: "Submission not found" });
    }

    submission.status = status;
    if (grade) submission.grade = grade;
    if (feedback) submission.feedback = feedback;

    await assignment.save();
    res.json({ success: true, assignment });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
