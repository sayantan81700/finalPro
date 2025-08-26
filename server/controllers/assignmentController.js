import Assignment from "../models/Assignment.js";
import Course from "../models/Course.js";
import path from "path";
import fs from "fs";

// Upload PDF
export const uploadAssignmentPDF = async (req, res) => {
  try {
    const { assignmentId } = req.body;
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Validate file type
    if (!req.file.mimetype.includes("pdf")) {
      // Delete the uploaded file
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: "Only PDF files are allowed" });
    }

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ message: "Assignment not found" });
    }

    // Delete old file if exists
    if (assignment.filePath && fs.existsSync(assignment.filePath)) {
      fs.unlinkSync(assignment.filePath);
    }

    // Update assignment with new file details
    assignment.filePath = req.file.path;
    assignment.fileName = req.file.originalname;
    assignment.fileSize = req.file.size;
    assignment.fileType = req.file.mimetype;
    await assignment.save();

    res.json({
      success: true,
      assignment,
      message: "Assignment PDF uploaded successfully",
    });
  } catch (error) {
    // Clean up file if upload fails
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: error.message });
  }
};

// Download PDF
export const downloadAssignmentPDF = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const userId = req.auth.userId; // From Clerk middleware

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment || !assignment.filePath) {
      return res
        .status(404)
        .json({ message: "Assignment not found or no file available" });
    }

    // Check if user has purchased the course
    // Support both array of ObjectIds and array of objects with studentId
    const course = await Course.findOne({
      _id: assignment.courseId,
      $or: [
        { enrolledStudents: userId },
        { "enrolledStudents.studentId": userId },
      ],
    });

    if (!course) {
      return res.status(403).json({
        message: "You need to purchase this course to download the assignment",
      });
    }

    // Check if file exists
    if (!fs.existsSync(assignment.filePath)) {
      return res.status(404).json({ message: "File not found on server" });
    }

    // Set appropriate headers and send file as download
    res.setHeader("Content-Type", assignment.fileType || "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=\"${assignment.fileName || "assignment.pdf"}\"`
    );
    const fileStream = fs.createReadStream(assignment.filePath);
    fileStream.pipe(res);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
