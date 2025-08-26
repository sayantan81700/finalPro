import express from "express";
import {
  addCourse,
  educatorDashboardData,
  getEducatorCourses,
  getEnrolledStudentsData,
  updateRoleToEducator,
  getAssignments,
  createAssignment,
  updateAssignmentStatus,
} from "../controllers/educatorController.js";

import { protectEducator } from "../middlewares/authMiddleware.js";
import multer from "multer";
import path from "path";

// Configure multer for educator uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/courses/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const fileFilter = (req, file, cb) => {
  if (
    file.mimetype.startsWith("image/") ||
    file.mimetype === "application/pdf"
  ) {
    cb(null, true);
  } else {
    cb(new Error("Only images and PDF files are allowed!"), false);
  }
};

const upload = multer({ storage, fileFilter });

const educatorRouter = express.Router();

//Add Educator Role
educatorRouter.get("/update-role", updateRoleToEducator);

//Course Routes
educatorRouter.post(
  "/add-course",
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "assignmentFile0", maxCount: 1 },
    { name: "assignmentFile1", maxCount: 1 },
    { name: "assignmentFile2", maxCount: 1 },
    { name: "assignmentFile3", maxCount: 1 },
    { name: "assignmentFile4", maxCount: 1 },
  ]),
  protectEducator,
  addCourse
);
educatorRouter.get("/courses", protectEducator, getEducatorCourses);
educatorRouter.get("/dashboard", protectEducator, educatorDashboardData);
educatorRouter.get(
  "/enrolled-students",
  protectEducator,
  getEnrolledStudentsData
);

//Assignment Routes
educatorRouter.get("/assignments", protectEducator, getAssignments);
educatorRouter.post("/assignments", protectEducator, createAssignment);
educatorRouter.patch(
  "/assignments/:assignmentId/status",
  protectEducator,
  updateAssignmentStatus
);

// Minimal test upload route for debugging
educatorRouter.post(
  "/test-upload",
  upload.fields([{ name: "image", maxCount: 1 }]),
  (req, res) => {
    console.log("[TEST UPLOAD] req.files:", req.files);
    res.json({ files: req.files });
  }
);

export default educatorRouter;
