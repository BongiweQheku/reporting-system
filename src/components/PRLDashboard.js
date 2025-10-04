// src/components/PRLDashboard.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import axios from "axios";

const PRLDashboard = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState(null);

  // --- Sample Data ---
  const [classes, setClasses] = useState([
    {
      id: 1,
      name: "Math 101",
      code: "MATH101",
      faculty: "Science",
      stream: "Science",
      students: [
        { id: 11, name: "Alice", progress: "80%", attendance: "6/7" },
        { id: 12, name: "Bob", progress: "70%", attendance: "5/7" },
      ],
    },
    {
      id: 2,
      name: "CS 102",
      code: "CS102",
      faculty: "Engineering",
      stream: "Engineering",
      students: [
        { id: 21, name: "Charlie", progress: "90%", attendance: "7/7" },
      ],
    },
  ]);

  const [reports, setReports] = useState([
    {
      id: 1,
      classId: 1,
      title: "Week 5 Lecture Summary",
      lecturerName: "Dr. John Doe",
      body: "Students performed well overall",
      stream: "Science",
      feedback: "",
    },
  ]);

  const [ratings, setRatings] = useState([
    {
      id: 1,
      student: "Alice",
      score: "Excellent",
      comment: "Great participation",
      classId: 1,
    },
  ]);

  const [newFeedback, setNewFeedback] = useState("");

  const toggleSection = (section) => {
    setActiveSection(activeSection === section ? null : section);
  };

  const handleAddFeedback = (reportId) => {
    if (!newFeedback.trim()) return alert("Enter feedback");
    setReports(
      reports.map((r) =>
        r.id === reportId ? { ...r, feedback: newFeedback.trim() } : r
      )
    );
    setNewFeedback("");
    alert("Feedback added");
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  // --- Excel Export ---
  const handleDownloadExcel = () => {
    const wb = XLSX.utils.book_new();

    // Classes
    const classData = classes.map((c) => ({
      ID: c.id,
      Name: c.name,
      Code: c.code,
      Faculty: c.faculty,
      Stream: c.stream,
      TotalStudents: c.students.length,
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(classData), "Classes");

    // Students (Monitoring)
    const studentData = [];
    classes.forEach((c) => {
      c.students.forEach((s) => {
        studentData.push({
          Class: c.name,
          Student: s.name,
          Progress: s.progress,
          Attendance: s.attendance,
        });
      });
    });
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(studentData), "Students");

    // Reports
    const reportData = reports.map((r) => ({
      Title: r.title,
      Class: classes.find((c) => c.id === r.classId)?.name || "N/A",
      Lecturer: r.lecturerName,
      Stream: r.stream,
      Body: r.body,
      Feedback: r.feedback || "",
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(reportData), "Reports");

    // Ratings
    const ratingData = ratings.map((r) => ({
      Student: r.student,
      Class: classes.find((c) => c.id === r.classId)?.name || "N/A",
      Score: r.score,
      Comment: r.comment,
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(ratingData), "Ratings");

    const wbout = XLSX.write(wb, { type: "array", bookType: "xlsx" });
    saveAs(new Blob([wbout], { type: "application/octet-stream" }), "PRLDashboard.xlsx");
  };

  return (
    <>
      <Navbar />
      <div className="container mt-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2>Principal Lecturer Dashboard</h2>
          <div>
            <button className="btn btn-success me-2" onClick={handleDownloadExcel}>
              📥 Download Excel
            </button>
            <button className="btn btn-danger" onClick={handleLogout}>
              🔒 Logout
            </button>
          </div>
        </div>

        <div className="card p-3 mt-3">
          {/* COURSES */}
          <div
            className="card-header clickable"
            onClick={() => toggleSection("courses")}
          >
            📚 Courses
          </div>
          {activeSection === "courses" && (
            <div className="card-body">
              <h5>All Courses & Lectures under your stream</h5>
              {classes.map((c) => (
                <div key={c.id} className="mb-2">
                  <strong>{c.name}</strong> ({c.code}) - Stream: {c.stream}
                  <div className="small">Faculty: {c.faculty}</div>
                  <div className="small">Students: {c.students.length}</div>
                  <ul className="list-group mt-1">
                    {c.students.map((s) => (
                      <li key={s.id} className="list-group-item py-1">
                        {s.name} - Progress: {s.progress} | Attendance: {s.attendance}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {/* REPORTS */}
          <div
            className="card-header clickable mt-3"
            onClick={() => toggleSection("reports")}
          >
            📝 Reports
          </div>
          {activeSection === "reports" && (
            <div className="card-body">
              <h5>Lecture Reports & Add Feedback</h5>
              {reports.map((r) => {
                const cls = classes.find((c) => c.id === r.classId);
                return (
                  <div key={r.id} className="mb-3 p-2 border rounded">
                    <strong>{r.title}</strong>{" "}
                    {cls && <small className="text-muted">({cls.name})</small>}
                    <div className="small">Lecturer: {r.lecturerName}</div>
                    <div className="mt-1">{r.body}</div>
                    <div className="mt-2">
                      <label>Feedback:</label>
                      <input
                        type="text"
                        className="form-control mb-1"
                        placeholder="Add feedback"
                        value={newFeedback}
                        onChange={(e) => setNewFeedback(e.target.value)}
                      />
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => handleAddFeedback(r.id)}
                      >
                        Submit Feedback
                      </button>
                    </div>
                    {r.feedback && (
                      <div className="mt-1">
                        <strong>Existing Feedback:</strong> {r.feedback}
                      </div>
                    )}
                  </div>
                );
              })}
              {reports.length === 0 && <div className="text-muted">No reports</div>}
            </div>
          )}

          {/* MONITORING */}
          <div
            className="card-header clickable mt-3"
            onClick={() => toggleSection("monitoring")}
          >
            📊 Monitoring
          </div>
          {activeSection === "monitoring" && (
            <div className="card-body">
              <h5>Student Monitoring (Progress & Attendance)</h5>
              {classes.map((c) => (
                <div key={c.id} className="mb-2">
                  <strong>{c.name}</strong>
                  <ul className="list-group mt-1">
                    {c.students.map((s) => (
                      <li key={s.id} className="list-group-item py-1">
                        {s.name} - Progress: {s.progress} | Attendance: {s.attendance}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {/* RATINGS */}
          <div
            className="card-header clickable mt-3"
            onClick={() => toggleSection("ratings")}
          >
            ⭐ Ratings
          </div>
          {activeSection === "ratings" && (
            <div className="card-body">
              <h5>Student Ratings</h5>
              {ratings.map((r) => {
                const cls = classes.find((c) => c.id === r.classId);
                return (
                  <div key={r.id} className="mb-2">
                    <strong>{r.student}</strong>{" "}
                    {cls && <small className="text-muted">({cls.name})</small>}
                    <div>
                      Score: {r.score} | Comment: {r.comment}
                    </div>
                  </div>
                );
              })}
              {ratings.length === 0 && <div className="text-muted">No ratings yet</div>}
            </div>
          )}

          {/* CLASSES */}
          <div
            className="card-header clickable mt-3"
            onClick={() => toggleSection("classes")}
          >
            🏫 Classes
          </div>
          {activeSection === "classes" && (
            <div className="card-body">
              {classes.map((c) => (
                <div key={c.id} className="mb-2 p-2 border rounded">
                  <strong>{c.name}</strong> ({c.code}) - Faculty: {c.faculty}
                  <div className="small">Stream: {c.stream}</div>
                  <div className="small">Total Students: {c.students.length}</div>
                </div>
              ))}
              {classes.length === 0 && <div className="text-muted">No classes</div>}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default PRLDashboard;
