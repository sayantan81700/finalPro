import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../../context/AppContext";
import { Line } from "rc-progress";
import Footer from "../../components/student/Footer";
import axios from "axios";
import { toast } from "react-toastify";
import AssignmentDownload from "../../components/AssignmentDownload";

const MyEnrollments = () => {
  const {
    enrolledCourses,
    calculateCourseDuration,
    navigate,
    userData,
    fetchUserEnrolledCourses,
    backendUrl,
    getToken,
    calculateNoOfLectures,
  } = useContext(AppContext);

  const [progressArray, setProgressArray] = useState([]);
  const [showAssignments, setShowAssignments] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [submissionStatus, setSubmissionStatus] = useState({});
  const [coursePendingMap, setCoursePendingMap] = useState({});

  const getCourseProgress = async () => {
    try {
      const token = await getToken();
      const tempProgressArray = await Promise.all(
        enrolledCourses.map(async (course) => {
          const { data } = await axios.post(
            `${backendUrl}/api/user/get-course-progress`,
            { courseId: course._id },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          let totalLectures = calculateNoOfLectures(course);
          const lectureCompleted = data.progressData
            ? data.progressData.lectureCompleted.length
            : 0;
          return { totalLectures, lectureCompleted };
        })
      );
      setProgressArray(tempProgressArray);
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Fetch assignments for all courses on mount
  const fetchAllAssignmentsStatus = async () => {
    try {
      const token = await getToken();
      const pendingMap = {};
      await Promise.all(
        enrolledCourses.map(async (course) => {
          const { data } = await axios.get(
            `${backendUrl}/api/user/course-assignments/${course._id}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          if (data.success) {
            // If any assignment is pending, mark as true
            const hasPending = data.assignments.some((assignment) => {
              const submission = assignment.submissions?.find(
                (sub) => sub.student === userData._id
              );
              return !submission || submission.status !== "submitted";
            });
            pendingMap[course._id] = hasPending && data.assignments.length > 0;
          } else {
            pendingMap[course._id] = false;
          }
        })
      );
      setCoursePendingMap(pendingMap);
    } catch (error) {
      // ignore
    }
  };

  const fetchAssignments = async (courseId) => {
    try {
      const token = await getToken();
      const { data } = await axios.get(
        `${backendUrl}/api/user/course-assignments/${courseId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        setAssignments(data.assignments);
        // Initialize submission status for each assignment
        const statusMap = {};
        data.assignments.forEach((assignment) => {
          const submission = assignment.submissions?.find(
            (sub) => sub.student === userData._id
          );
          statusMap[assignment._id] = submission
            ? submission.status
            : "pending";
        });
        setSubmissionStatus(statusMap);
        setShowAssignments(true);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleSubmitAllAssignments = async (courseId) => {
    try {
      const token = await getToken();
      // Fetch assignments for this course
      const { data } = await axios.get(
        `${backendUrl}/api/user/course-assignments/${courseId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        const pendingAssignments = data.assignments.filter((assignment) => {
          const submission = assignment.submissions?.find(
            (sub) => sub.student === userData._id
          );
          return !submission || submission.status !== "submitted";
        });
        for (const assignment of pendingAssignments) {
          await axios.post(
            `${backendUrl}/api/user/submit-assignment/${assignment._id}`,
            {},
            { headers: { Authorization: `Bearer ${token}` } }
          );
        }
        toast.success("All pending assignments submitted!");
        fetchAllAssignmentsStatus();
      }
    } catch (error) {
      toast.error("Failed to submit assignments");
    }
  };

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
        fetchAllAssignmentsStatus();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleViewAssignments = (course) => {
    setSelectedCourse(course);
    fetchAssignments(course._id);
  };

  useEffect(() => {
    if (userData) {
      fetchUserEnrolledCourses();
    }
  }, [userData]);

  useEffect(() => {
    if (enrolledCourses.length > 0) {
      getCourseProgress();
      fetchAllAssignmentsStatus();
    }
    // eslint-disable-next-line
  }, [enrolledCourses]);

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <div className="flex-1">
        <div className="md:px-36 px-8 pt-10">
          <h1 className="text-2xl font-semibold">My Enrollments</h1>
          <table className="md:table-auto table-fixed w-full overflow-hidden border mt-10">
            <thead className="text-gray-900 border-b border-gray-500/20 text-sm text-left max-sm:hidden">
              <tr>
                <th className="px-4 py-3 font-semibold truncate">Course</th>
                <th className="px-4 py-3 font-semibold truncate">Duration</th>
                <th className="px-4 py-3 font-semibold truncate">Completed</th>
                <th className="px-4 py-3 font-semibold truncate">
                  Assignments
                </th>
                <th className="px-4 py-3 font-semibold truncate">Status</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {enrolledCourses.map((course, index) => (
                <tr key={index} className="border-b border-gray-500/20">
                  <td className="md:px-4 pl-2 md:pl-4 py-3 flex items-center space-x-3">
                    <img
                      src={course.courseThumbnail}
                      alt=""
                      className="w-14 sm:w-24 md:w-28"
                    />
                    <div className="flex-1">
                      <p className="mb-1 max-sm:text-sm">
                        {course.courseTitle}
                      </p>
                      <Line
                        strokeWidth={2}
                        percent={
                          progressArray[index]
                            ? (progressArray[index].lectureCompleted * 100) /
                              progressArray[index].totalLectures
                            : 0
                        }
                        className="bg-gray-300 rounded-full"
                      />
                    </div>
                  </td>
                  <td className="px-4 py-3 max-sm:hidden">
                    {calculateCourseDuration(course)}
                  </td>
                  <td className="px-4 py-3 max-sm:hidden">
                    {progressArray[index] &&
                      `${progressArray[index].lectureCompleted}/${progressArray[index].totalLectures}`}{" "}
                    <span>Lectures</span>
                  </td>
                  <td className="px-4 py-3 h-full">
                    <div className="flex items-center justify-center h-full">
                      <button
                        onClick={() => handleViewAssignments(course)}
                        className="px-3 sm:px-5 py-1.5 sm:py-2 bg-green-600 max-sm:text-xs text-white"
                      >
                        View Assignments
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 max-sm:text-right">
                    <button
                      onClick={() => navigate("/player/" + course._id)}
                      className="px-3 sm:px-5 py-1.5 sm:py-2 bg-blue-600 max-sm:text-xs text-white"
                    >
                      {progressArray[index] &&
                      progressArray[index].lectureCompleted /
                        progressArray[index].totalLectures ===
                        1
                        ? "Completed"
                        : "On Going"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Assignments Modal */}
          {showAssignments && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded-lg w-full max-w-2xl max-h-[80vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold">
                    Assignments - {selectedCourse?.courseTitle}
                  </h2>
                  <button
                    onClick={() => setShowAssignments(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    ✕
                  </button>
                </div>
                {assignments.length > 0 ? (
                  <div className="space-y-4">
                    {assignments.map((assignment) => (
                      <div
                        key={assignment._id}
                        className="border border-gray-200 rounded-lg p-4"
                      >
                        <h3 className="font-medium text-lg mb-2">
                          {assignment.title}
                        </h3>
                        <p className="text-gray-600 mb-2">
                          {assignment.description}
                        </p>
                        <div className="flex justify-between items-center">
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
                          {assignment.filePath && (
                            <div className="ml-4">
                              <AssignmentDownload
                                assignmentId={assignment._id}
                                fileName={assignment.fileName}
                              />
                            </div>
                          )}
                          {submissionStatus[assignment._id] !== "submitted" && (
                            <button
                              onClick={() =>
                                handleSubmitAssignment(assignment._id)
                              }
                              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                            >
                              Submit
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">
                    No assignments available for this course.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default MyEnrollments;
