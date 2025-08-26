import express from "express";
import {
  addUserRating,
  getUserCourseProgress,
  getUserData,
  purchaseCourse,
  updateUserCourseProgress,
  userEnrolledCourses,
  downloadAssignment,
} from "../controllers/userController.js";
import Assignment from "../models/Assignment.js";
import User from "../models/User.js";
import { protectUser } from "../middlewares/authMiddleware.js";
import Course from "../models/Course.js";

const userRouter = express.Router();

userRouter.get("/data", getUserData);
userRouter.get("/enrolled-courses", userEnrolledCourses);
userRouter.post("/purchase", purchaseCourse);
userRouter.post("/update-course-progress", updateUserCourseProgress);
userRouter.post("/get-course-progress", getUserCourseProgress);
userRouter.post("/add-rating", addUserRating);

// Get course assignments
userRouter.get(
  "/course-assignments/:courseId",
  protectUser,
  async (req, res) => {
    try {
      const { courseId } = req.params;
      const userId = req.auth.userId;

      // Verify user is enrolled in the course
      const user = await User.findById(userId);
      if (!user.enrolledCourses.includes(courseId)) {
        return res.json({
          success: false,
          message: "Not enrolled in this course",
        });
      }

      // Get assignments for the course
      const assignments = await Assignment.find({ courseId })
        .select("_id title description dueDate submissions filePath fileName")
        .lean();

      // Add submission status for the current user
      const assignmentsWithStatus = assignments.map((assignment) => {
        const submission = assignment.submissions?.find(
          (sub) => sub.student === userId
        );
        return {
          ...assignment,
          submissions: submission ? [submission] : [],
        };
      });

      res.json({ success: true, assignments: assignmentsWithStatus });
    } catch (error) {
      res.json({ success: false, message: error.message });
    }
  }
);

// Download assignment file
userRouter.get(
  "/download-assignment/:assignmentId",
  protectUser,
  downloadAssignment
);

// Submit assignment
userRouter.post(
  "/submit-assignment/:assignmentId",
  protectUser,
  async (req, res) => {
    try {
      const { assignmentId } = req.params;
      const userId = req.auth.userId;

      const assignment = await Assignment.findById(assignmentId);
      if (!assignment) {
        return res.json({
          success: false,
          message: "Assignment not found",
        });
      }

      // Check if student is already enrolled in the course
      const course = await Course.findOne({
        _id: assignment.courseId,
        enrolledStudents: userId,
      });
      if (!course) {
        return res.json({
          success: false,
          message: "Not enrolled in this course",
        });
      }

      // Check if student has already submitted
      const existingSubmission = assignment.submissions.find(
        (sub) => sub.student === userId
      );

      if (existingSubmission) {
        existingSubmission.status = "submitted";
        existingSubmission.submittedAt = new Date();
      } else {
        assignment.submissions.push({
          student: userId,
          status: "submitted",
          submittedAt: new Date(),
        });
      }

      await assignment.save();
      res.json({ success: true, message: "Assignment submitted successfully" });
    } catch (error) {
      res.json({ success: false, message: error.message });
    }
  }
);

export default userRouter;
