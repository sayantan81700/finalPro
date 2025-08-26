import express from "express";
import {
  getAllCourses,
  getCourseId,
  getCoursesByTopic,
} from "../controllers/courseController.js";

const courseRouter = express.Router();

courseRouter.get("/all", getAllCourses);
courseRouter.get("/:id", getCourseId);
courseRouter.get("/by-topic/:topic", getCoursesByTopic);

export default courseRouter;
