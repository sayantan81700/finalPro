import React, { useState } from "react";
import axios from "axios";
import { useToast } from "../contexts/ToastContext";

const AssignmentUpload = ({ assignmentId, onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const { showToast } = useToast();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === "application/pdf") {
      setFile(selectedFile);
    } else {
      showToast("Please select a PDF file", "error");
      e.target.value = null;
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      showToast("Please select a file to upload", "error");
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("pdf", file);
      formData.append("assignmentId", assignmentId);

      const response = await axios.post(
        "/api/assignment/upload-pdf",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.success) {
        showToast("Assignment PDF uploaded successfully", "success");
        setFile(null);
        if (onUploadSuccess) {
          onUploadSuccess(response.data.assignment);
        }
      }
    } catch (error) {
      showToast(
        error.response?.data?.message || "Failed to upload PDF",
        "error"
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4">Upload Assignment PDF</h3>
      <form onSubmit={handleUpload} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select PDF File
          </label>
          <input
            type="file"
            accept=".pdf"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-md file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100"
          />
        </div>
        <button
          type="submit"
          disabled={!file || uploading}
          className={`w-full py-2 px-4 rounded-md text-white font-medium
            ${
              !file || uploading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
        >
          {uploading ? "Uploading..." : "Upload PDF"}
        </button>
      </form>
    </div>
  );
};

export default AssignmentUpload;
