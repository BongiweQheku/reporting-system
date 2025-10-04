// src/components/dashboards/StudentDashboard.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import axios from "axios";

const StudentDashboard = () => {
  const [ratings, setRatings] = useState({});
  const [submittedRatings, setSubmittedRatings] = useState(null);
  const [report, setReport] = useState("");
  const [submittedReports, setSubmittedReports] = useState([]);
  const [monitoring, setMonitoring] = useState([
    { id: 1, category: "Academic Progress", value: "" },
    { id: 2, category: "Study Habits", value: "" },
    { id: 3, category: "Learning Goals", value: "" },
    { id: 4, category: "Personal Growth", value: "" },
    { id: 5, category: "Health & Wellbeing", value: "" },
    { id: 6, category: "Attendance", value: "" },
    { id: 7, category: "Assignments Completed", value: "" },
    { id: 8, category: "Participation", value: "" },
  ]);

  // Lecturer info
  const lecturerInfo = {
    name: "Dr. John Doe",
    course: "Mathematics 101",
    courseCode: "MATH101",
  };

  const navigate = useNavigate();

  const criteriaList = [
    "Subject Knowledge",
    "Communication Skills",
    "Punctuality",
    "Availability for Students",
    "Feedback Quality",
    "Teaching Methods",
    "Student Engagement",
    "Professionalism",
  ];

  const ratingValues = { Excellent: 4, Good: 3, Average: 2, Poor: 1 };
  const [activeSection, setActiveSection] = useState(null);

  const toggleSection = (section) => {
    setActiveSection(activeSection === section ? null : section);
  };

  const handleMonitoringChange = (id, value) => {
    setMonitoring(
      monitoring.map((item) =>
        item.id === id ? { ...item, value } : item
      )
    );
  };

  const handleRatingChange = (criterion, value) => {
    setRatings({ ...ratings, [criterion]: value });
  };

  const handleSubmitRatings = () => {
    if (Object.keys(ratings).length < criteriaList.length) {
      alert("Please rate all criteria before submitting!");
      return;
    }
    setSubmittedRatings(ratings);
    alert("Lecturer rating submitted successfully ✅");
  };

  const handleSubmitReport = () => {
    if (report.trim() === "") return;
    setSubmittedReports([...submittedReports, report]);
    setReport("");
    alert("Report submitted successfully to PRL ✅");
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const calculateAverage = () => {
    if (!submittedRatings) return 0;
    const total = Object.values(submittedRatings).reduce(
      (sum, val) => sum + ratingValues[val],
      0
    );
    return (total / criteriaList.length).toFixed(2);
  };

  // 📌 Export data to Excel
  const handleExportExcel = () => {
    // Overview info
    const overviewData = [
      { Lecturer: lecturerInfo.name, Course: lecturerInfo.course, Code: lecturerInfo.courseCode },
    ];

    // Monitoring Data
    const monitoringData = monitoring.map((item) => ({
      Category: item.category,
      Value: item.value,
    }));

    // Reports
    const reportData = submittedReports.map((r, i) => ({
      Report_No: i + 1,
      Report: r,
    }));

    // Ratings
    const ratingData = submittedRatings
      ? Object.entries(submittedRatings).map(([criterion, value]) => ({
          Criterion: criterion,
          Rating: value,
        }))
      : [];

    const wb = XLSX.utils.book_new();

    const wsOverview = XLSX.utils.json_to_sheet(overviewData);
    XLSX.utils.book_append_sheet(wb, wsOverview, "Overview");

    const wsMonitoring = XLSX.utils.json_to_sheet(monitoringData);
    XLSX.utils.book_append_sheet(wb, wsMonitoring, "Monitoring");

    const wsReports = XLSX.utils.json_to_sheet(reportData);
    XLSX.utils.book_append_sheet(wb, wsReports, "Reports");

    const wsRatings = XLSX.utils.json_to_sheet(ratingData);
    XLSX.utils.book_append_sheet(wb, wsRatings, "Ratings");

    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(new Blob([wbout], { type: "application/octet-stream" }), "StudentDashboardData.xlsx");
  };

  return (
    <div className="container student-dashboard">
      <div className="student-dashboard-header d-flex justify-content-between align-items-center">
        <h2>🎓 Student Dashboard</h2>
        <div>
          <button className="btn btn-outline-success me-2" onClick={handleExportExcel}>
            ⬇️ Download Excel
          </button>
          <button className="btn btn-danger" onClick={handleLogout}>
            🚪 Logout
          </button>
        </div>
      </div>

      {/* Monitoring Section */}
      <div className="card dashboard-card mb-3">
        <div
          className="card-header clickable"
          onClick={() => toggleSection("monitoring")}
        >
          📊 Monitoring - {lecturerInfo.name} ({lecturerInfo.course} - {lecturerInfo.courseCode})
        </div>
        {activeSection === "monitoring" && (
          <div className="card-body">
            {monitoring.map((item) => (
              <div className="mb-3" key={item.id}>
                <label><strong>{item.category}:</strong></label>
                <input
                  type="text"
                  className="form-control"
                  placeholder={`Enter ${item.category}`}
                  value={item.value}
                  onChange={(e) => handleMonitoringChange(item.id, e.target.value)}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Report Lecturer Section */}
      <div className="card dashboard-card mb-3">
        <div
          className="card-header clickable"
          onClick={() => toggleSection("report")}
        >
          📝 Report Lecturer - {lecturerInfo.name} ({lecturerInfo.course} - {lecturerInfo.courseCode})
        </div>
        {activeSection === "report" && (
          <div className="card-body">
            <textarea
              className="form-control"
              rows="3"
              placeholder="Write your report..."
              value={report}
              onChange={(e) => setReport(e.target.value)}
            />
            <button
              className="btn btn-primary mt-2"
              onClick={handleSubmitReport}
            >
              Submit Report
            </button>
            {submittedReports.length > 0 && (
              <div className="submitted-reports mt-3">
                <h5>📂 Submitted Reports</h5>
                <ul className="list-group">
                  {submittedReports.map((r, i) => (
                    <li key={i} className="list-group-item">{r}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Rate Lecturer Section */}
      <div className="card dashboard-card mb-3">
        <div
          className="card-header clickable"
          onClick={() => toggleSection("rating")}
        >
          📌 Rate Lecturer Performance - {lecturerInfo.name} ({lecturerInfo.course} - {lecturerInfo.courseCode})
        </div>
        {activeSection === "rating" && (
          <div className="card-body">
            {criteriaList.map((criterion, i) => (
              <div className="mb-3" key={i}>
                <label><strong>{criterion}:</strong></label>
                <select
                  className="form-control"
                  value={ratings[criterion] || ""}
                  onChange={(e) => handleRatingChange(criterion, e.target.value)}
                >
                  <option value="">-- Select Rating --</option>
                  <option value="Excellent">Excellent</option>
                  <option value="Good">Good</option>
                  <option value="Average">Average</option>
                  <option value="Poor">Poor</option>
                </select>
              </div>
            ))}
            <button
              className="btn btn-success mt-2"
              onClick={handleSubmitRatings}
            >
              Submit Ratings
            </button>
            {submittedRatings && (
              <div className="mt-3">
                <h5>✅ Submitted Ratings:</h5>
                <ul>
                  {Object.entries(submittedRatings).map(([criterion, value], i) => (
                    <li key={i}>{criterion}: <strong>{value}</strong></li>
                  ))}
                </ul>
                <p>
                  ⭐ Average Score: <strong>{calculateAverage()}</strong> / 4
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
