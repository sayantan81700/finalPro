import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema({
  student: {
    type: String,
    ref: "User",
    required: true,
  },
  submittedAt: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ["pending", "submitted", "graded", "late"],
    default: "pending",
  },
  grade: {
    type: Number,
    min: 0,
    max: 100,
  },
  feedback: String,
});

const assignmentSchema = new mongoose.Schema({
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true,
  },
  courseTitle: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  educator: {
    type: String, // Clerk userId
    required: true,
  },
  status: {
    type: String,
    enum: ["active", "completed", "cancelled"],
    default: "active",
  },
  submissions: [submissionSchema],
  filePath: {
    type: String, // Path to the uploaded PDF file
  },
  fileName: {
    type: String, // Original filename
  },
  fileSize: {
    type: Number, // File size in bytes
  },
  fileType: {
    type: String, // MIME type
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Assignment", assignmentSchema);
