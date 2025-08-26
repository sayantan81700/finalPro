import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../../context/AppContext";
import { useParams } from "react-router-dom";
import { assets } from "../../assets/assets";
import humanizeDuration from "humanize-duration";
import YouTube from "react-youtube";
import Footer from "../../components/student/Footer";
import Rating from "../../components/student/Rating";
import axios from "axios";
import { toast } from "react-toastify";
import Loading from "../../components/student/Loading";
import AssignmentDownload from "../../components/AssignmentDownload";
import { getYouTubeVideoId } from "../../utils/youtubeUtils";

const Player = () => {
  const {
    enrolledCourses,
    calculateChapterTime,
    backendUrl,
    getToken,
    userData,
    fetchUserEnrolledCourses,
  } = useContext(AppContext);
  const { courseId } = useParams();
  const [courseData, setCourseData] = useState(null);
  const [openSections, setOpenSections] = useState({});
  const [playerData, setPlayerData] = useState(null);
  const [progressData, setProgressData] = useState(null);
  const [initialRating, setInitialRating] = useState(0);
  const [assignments, setAssignments] = useState([]);
  const [showAssignments, setShowAssignments] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState({});

  const getCourseData = () => {
    enrolledCourses.map((course) => {
      if (course._id === courseId) {
        setCourseData(course);
        course.courseRatings.map((item) => {
          if (item.userId === userData._id) {
            setInitialRating(item.rating);
          }
        });
      }
    });
  };

  const toggleSection = (index) => {
    setOpenSections((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  useEffect(() => {
    if (enrolledCourses.length > 0) {
      getCourseData();
    }
  }, [enrolledCourses]);

  const markLectureAsCompleted = async (lectureId) => {
    try {
      const token = await getToken();
      const { data } = await axios.post(
        backendUrl + "/api/user/update-course-progress",
        { courseId, lectureId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) {
        toast.success(data.message);
        getCourseProgress();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const getCourseProgress = async () => {
    try {
      const token = await getToken();
      const { data } = await axios.post(
        backendUrl + "/api/user/get-course-progress",
        { courseId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) {
        setProgressData(data.progressData);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleRate = async (rating) => {
    try {
      const token = await getToken();
      const { data } = await axios.post(
        backendUrl + "/api/user/add-rating",
        { courseId, rating },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success(data.message);
        fetchUserEnrolledCourses();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const fetchAssignments = async () => {
    try {
      const token = await getToken();
      const { data } = await axios.get(
        `${backendUrl}/api/user/course-assignments/${courseId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        setAssignments(data.assignments);
      }
    } catch (error) {
      console.error("Error fetching assignments:", error);
    }
  };

  useEffect(() => {
    if (courseId) {
      fetchAssignments();
    }
  }, [courseId]);

  useEffect(() => {
    getCourseProgress();
  }, []);

  const handleSubmitAssignment = async (assignmentId) => {
    try {
      const token = await getToken();
      const { data } = await axios.post(
        `${backendUrl}/api/user/submit-assignment/${assignmentId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success(data.message);
        setSubmissionStatus((prev) => ({
          ...prev,
          [assignmentId]: "submitted",
        }));
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (assignments.length > 0 && userData) {
      const statusMap = {};
      assignments.forEach((assignment) => {
        const submission = assignment.submissions?.find(
          (sub) => sub.student === userData._id
        );
        statusMap[assignment._id] = submission ? submission.status : "pending";
      });
      setSubmissionStatus(statusMap);
    }
  }, [assignments, userData]);

  return courseData ? (
    <>
      <div className="p-4 sm:p-10 md:grid md:grid-cols-2 gap-10 md:px-36">
        {/* left column */}
        <div className="text-gray-800">
          <h2 className="text-xl font-semibold">Course Structure</h2>
          <div className="pt-5">
            {courseData &&
              courseData.courseContent.map((chapter, index) => (
                <div
                  key={index}
                  className="border border-gray-300 bg-white mb-2 rounded"
                >
                  <div
                    className=" flex items-center justify-between px-4 py-3 cursor-pointer select-none "
                    onClick={() => toggleSection(index)}
                  >
                    <div className=" flex items-center gap-2 ">
                      <img
                        className={`transform transition-transform ${
                          openSections[index] ? "rotate-180" : ""
                        }`}
                        src={assets.down_arrow_icon}
                        alt="arrow icon"
                      />
                      <p className=" font-medium md:text-base text-sm ">
                        {chapter.chapterTitle}
                      </p>
                    </div>
                    <p className=" text-sm md:text-default ">
                      {chapter.chapterContent.length} lectures -{" "}
                      {calculateChapterTime(chapter)}
                    </p>
                  </div>
                  <div
                    className={` overflow-hidden transition-all duration-300 ${
                      openSections[index] ? "max-h-96" : "max-h-0"
                    } `}
                  >
                    <ul className=" list-disc md:pl-10 pl-4 pr-4 py-2 text-gray-600 border-t border-gray-300 ">
                      {chapter.chapterContent.map((lecture, i) => (
                        <li key={i} className=" flex items-start gap-2 py-1 ">
                          <img
                            src={
                              progressData &&
                              progressData.lectureCompleted.includes(
                                lecture.lectureId
                              )
                                ? assets.blue_tick_icon
                                : assets.play_icon
                            }
                            alt="play icon"
                            className="w-4 h-4 mt-1"
                          />
                          <div className=" flex items-center justify-between w-full text-gray-800 text-xs md:text-default ">
                            <p>{lecture.lectureTitle}</p>
                            <div className=" flex gap-2">
                              {lecture.lectureUrl && (
                                <p
                                  className=" text-blue-500 cursor-pointer"
                                  onClick={() => {
                                    const videoId = getYouTubeVideoId(
                                      lecture.lectureUrl
                                    );
                                    console.log(
                                      "Original URL:",
                                      lecture.lectureUrl
                                    );
                                    console.log("Extracted Video ID:", videoId);
                                    setPlayerData({
                                      ...lecture,
                                      chapter: index + 1,
                                      lecture: i + 1,
                                    });
                                  }}
                                >
                                  Watch
                                </p>
                              )}
                              <p>
                                {humanizeDuration(
                                  lecture.lectureDuration * 60 * 1000,
                                  { units: ["h", "m"] }
                                )}
                              </p>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
          </div>
          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-4">Course Assignments</h2>
            <div className="space-y-4">
              {assignments.length > 0 ? (
                assignments.map((assignment) => (
                  <div
                    key={assignment._id}
                    className="border border-gray-300 bg-white rounded p-4"
                  >
                    <h3 className="font-medium text-lg mb-2">
                      {assignment.title}
                    </h3>
                    <p className="text-gray-600 mb-2">
                      {assignment.description}
                    </p>
                    <div className="flex items-center gap-4">
                      {assignment.filePath && (
                        <AssignmentDownload
                          assignmentId={assignment._id}
                          fileName={assignment.fileName}
                        />
                      )}
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          submissionStatus[assignment._id] === "submitted"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {submissionStatus[assignment._id] === "submitted"
                          ? "Submitted"
                          : "Pending"}
                      </span>
                      {submissionStatus[assignment._id] !== "submitted" && (
                        <button
                          onClick={() => handleSubmitAssignment(assignment._id)}
                          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                          Submit
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">
                  No assignments available for this course.
                </p>
              )}
            </div>
          </div>
          <div className=" flex items-center gap-2 py-3 mt-10">
            <h1 className="text-xl font-bold">Rate this Course</h1>
            <Rating initialRating={initialRating} onRate={handleRate} />
          </div>
        </div>
        {/* Right column */}
        <div className="md:mt-10">
          {playerData && getYouTubeVideoId(playerData.lectureUrl) ? (
            <div>
              {" "}
              <YouTube
                videoId={getYouTubeVideoId(playerData.lectureUrl)}
                iframeClassName="w-full aspect-video"
                onError={(error) => {
                  console.error("YouTube player error:", error);
                  toast.error("Failed to load video. Please check the URL.");
                }}
              />
              <div className=" flex justify-between items-center mt-1">
                <p>
                  {playerData.chapter}.{playerData.lecture}
                  {playerData.lectureTitle}
                </p>
                <button
                  onClick={() => markLectureAsCompleted(playerData.lectureId)}
                  className="text-blue-600"
                >
                  {progressData &&
                  progressData.lectureCompleted.includes(playerData.lectureId)
                    ? "Completed"
                    : "Mark Complete"}
                </button>
              </div>
            </div>
          ) : playerData && !getYouTubeVideoId(playerData.lectureUrl) ? (
            <div className="w-full aspect-video bg-gray-100 flex items-center justify-center">
              <div className="text-center p-4">
                <p className="text-red-500 font-medium">Invalid YouTube URL</p>
                <p className="text-sm text-gray-600 mt-2">
                  The video URL format is not supported. Please use a valid
                  YouTube URL.
                </p>
              </div>
            </div>
          ) : (
            <img src={courseData ? courseData.courseThumbnail : ""} alt="" />
          )}
        </div>
      </div>
      <Footer />
    </>
  ) : (
    <Loading />
  );
};

export default Player;
