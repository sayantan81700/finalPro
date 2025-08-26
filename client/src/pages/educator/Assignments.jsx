import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../../context/AppContext";
import Loading from "../../components/student/Loading";
import axios from "axios";
import { toast } from "react-toastify";
import AssignmentUpload from "../../components/AssignmentUpload";

const Assignments = () => {
  const { backendUrl, isEducator, getToken } = useContext(AppContext);
  const [assignments, setAssignments] = useState(null);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const fetchAssignments = async () => {
    try {
      const token = await getToken();
      const { data } = await axios.get(
        backendUrl + "/api/educator/assignments",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (data.success) {
        setAssignments(data.assignments);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (isEducator) {
      fetchAssignments();
    }
  }, [isEducator]);

  const handleUploadSuccess = (updatedAssignment) => {
    setAssignments((prevAssignments) =>
      prevAssignments.map((assignment) =>
        assignment._id === updatedAssignment._id
          ? updatedAssignment
          : assignment
      )
    );
    setShowUploadModal(false);
    setSelectedAssignment(null);
  };

  return assignments ? (
    <div className="min-h-screen flex flex-col items-start justify-between md:p-8 md:pb-0 p-4 pt-8 pb-0">
      <div className="w-full">
        {/* Assignment Status Table Only */}
        <h2 className="pb-4 text-lg font-medium">Assignment Status</h2>
        <div className="flex flex-col items-center max-w-4xl w-full overflow-hidden rounded-md bg-white border border-gray-500/20">
          <table className="md:table-auto table-fixed w-full overflow-hidden">
            <thead className="text-gray-900 border-b border-gray-500/20 text-sm text-left">
              <tr>
                <th className="px-4 py-3 font-semibold">Course</th>
                <th className="px-4 py-3 font-semibold">Assignment</th>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">PDF Status</th>
              </tr>
            </thead>
            <tbody className="text-sm text-gray-500">
              {assignments.map((assignment, index) => (
                <React.Fragment key={assignment._id}>
                  {assignment.submissions.map((submission, subIndex) => (
                    <tr
                      key={`${assignment._id}-${subIndex}`}
                      className="border-b border-gray-500/20"
                    >
                      <td className="px-4 py-3">{assignment.courseTitle}</td>
                      <td className="px-4 py-3">{assignment.title}</td>
                      <td className="px-4 py-3 flex items-center space-x-3">
                        <img
                          src={submission.student.imageUrl}
                          alt="Profile"
                          className="w-9 h-9 rounded-full"
                        />
                        <span className="truncate">
                          {submission.student.name}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            submission.status === "submitted"
                              ? "bg-green-100 text-green-800"
                              : submission.status === "late"
                              ? "bg-red-100 text-red-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {submission.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            assignment.filePath
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {assignment.filePath ? "PDF Available" : "No PDF"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {/* Actions column removed */}
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  ) : (
    <Loading />
  );
};

export default Assignments;
