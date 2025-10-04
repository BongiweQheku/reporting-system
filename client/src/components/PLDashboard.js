// src/components/PLDashboard.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import axios from "axios";

const PLDashboard = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState(null);

  // --- Sample Data ---
  const [courses, setCourses] = useState([
    { id: 1, name: "Math 101", modules: ["Algebra", "Calculus"], lecturer: "Dr. John Doe" },
    { id: 2, name: "CS 102", modules: ["Programming", "Data Structures"], lecturer: "Prof. Alice Smith" },
  ]);

  const [classes, setClasses] = useState([
    { id: 1, name: "Math 101", code: "MATH101", faculty: "Science", students: [{ id: 11, name: "Alice", progress: "80%", attendance: "6/7" }] },
    { id: 2, name: "CS 102", code: "CS102", faculty: "Engineering", students: [{ id: 21, name: "Bob", progress: "90%", attendance: "7/7" }] },
  ]);

  const [reports, setReports] = useState([
    { id: 1, classId: 1, title: "Week 5 Summary", lecturerName: "Dr. John Doe", body: "Students performed well", stream: "Science", feedback: "" },
  ]);

  const [ratings, setRatings] = useState([
    { id: 1, student: "Alice", score: "Excellent", comment: "Great participation", classId: 1 },
  ]);

  // --- Temporary form states ---
  const [newCourseName, setNewCourseName] = useState("");
  const [newCourseModules, setNewCourseModules] = useState("");
  const [newCourseLecturer, setNewCourseLecturer] = useState("");

  const toggleSection = (section) => setActiveSection(activeSection === section ? null : section);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  // --- Add Course ---
  const handleAddCourse = () => {
    if (!newCourseName.trim()) return alert("Enter course name");
    const id = Date.now();
    setCourses([...courses, { id, name: newCourseName, modules: newCourseModules.split(","), lecturer: newCourseLecturer }]);
    setNewCourseName(""); setNewCourseModules(""); setNewCourseLecturer("");
    alert("Course added");
  };

  // --- Excel Export ---
  const handleDownloadExcel = () => {
    const wb = XLSX.utils.book_new();

    // Courses sheet
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(courses.map(c => ({
      Name: c.name,
      Modules: c.modules.join(", "),
      Lecturer: c.lecturer,
    }))), "Courses");

    // Classes sheet
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(classes.map(c => ({
      Name: c.name,
      Code: c.code,
      Faculty: c.faculty,
      TotalStudents: c.students.length
    }))), "Classes");

    // Reports sheet
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(reports.map(r => ({
      Title: r.title,
      Class: classes.find(c => c.id === r.classId)?.name || "N/A",
      Lecturer: r.lecturerName,
      Stream: r.stream,
      Body: r.body,
      Feedback: r.feedback,
    }))), "Reports");

    // Ratings sheet
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(ratings.map(r => ({
      Student: r.student,
      Class: classes.find(c => c.id === r.classId)?.name || "N/A",
      Score: r.score,
      Comment: r.comment
    }))), "Ratings");

    const wbout = XLSX.write(wb, { type: "array", bookType: "xlsx" });
    saveAs(new Blob([wbout], { type: "application/octet-stream" }), "PLDashboard.xlsx");
  };

  return (
    <>
      <Navbar />
      <div className="container mt-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2>Program Leader Dashboard</h2>
          <div>
            <button className="btn btn-success me-2" onClick={handleDownloadExcel}>📥 Download Excel</button>
            <button className="btn btn-danger" onClick={handleLogout}>🔒 Logout</button>
          </div>
        </div>

        <div className="card p-3 mt-3">
          {/* COURSES */}
          <div className="card-header clickable" onClick={() => toggleSection("courses")}>📚 Courses</div>
          {activeSection === "courses" && (
            <div className="card-body">
              <h5>Manage Courses</h5>
              <ul className="list-group mb-3">
                {courses.map(c => (
                  <li key={c.id} className="list-group-item">
                    <strong>{c.name}</strong> - Modules: {c.modules.join(", ")} - Lecturer: {c.lecturer}
                  </li>
                ))}
                {courses.length === 0 && <li className="list-group-item">No courses yet</li>}
              </ul>
              <div className="row g-2">
                <div className="col-md-4">
                  <input className="form-control" placeholder="Course Name" value={newCourseName} onChange={e => setNewCourseName(e.target.value)} />
                </div>
                <div className="col-md-4">
                  <input className="form-control" placeholder="Modules (comma separated)" value={newCourseModules} onChange={e => setNewCourseModules(e.target.value)} />
                </div>
                <div className="col-md-3">
                  <input className="form-control" placeholder="Lecturer" value={newCourseLecturer} onChange={e => setNewCourseLecturer(e.target.value)} />
                </div>
                <div className="col-md-1">
                  <button className="btn btn-primary w-100" onClick={handleAddCourse}>Add</button>
                </div>
              </div>
            </div>
          )}

          {/* REPORTS */}
          <div className="card-header clickable mt-3" onClick={() => toggleSection("reports")}>📝 Reports</div>
          {activeSection === "reports" && (
            <div className="card-body">
              <h5>View Reports from PRL</h5>
              <ul className="list-group">
                {reports.map(r => {
                  const cls = classes.find(c => c.id === r.classId);
                  return (
                    <li key={r.id} className="list-group-item">
                      <strong>{r.title}</strong> ({cls?.name || "N/A"}) - {r.lecturerName}
                      <div className="small">{r.body}</div>
                    </li>
                  );
                })}
                {reports.length === 0 && <li className="list-group-item">No reports</li>}
              </ul>
            </div>
          )}

          {/* MONITORING */}
          <div className="card-header clickable mt-3" onClick={() => toggleSection("monitoring")}>📊 Monitoring</div>
          {activeSection === "monitoring" && (
            <div className="card-body">
              <h5>Student Monitoring</h5>
              {classes.map(c => (
                <div key={c.id} className="mb-2">
                  <strong>{c.name}</strong>
                  <ul className="list-group mt-1">
                    {c.students.map(s => (
                      <li key={s.id} className="list-group-item">
                        {s.name} - Progress: {s.progress} | Attendance: {s.attendance}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {/* CLASSES */}
          <div className="card-header clickable mt-3" onClick={() => toggleSection("classes")}>🏫 Classes</div>
          {activeSection === "classes" && (
            <div className="card-body">
              {classes.map(c => (
                <div key={c.id} className="mb-2 p-2 border rounded">
                  <strong>{c.name}</strong> ({c.code}) - Faculty: {c.faculty} - Students: {c.students.length}
                </div>
              ))}
            </div>
          )}

          {/* LECTURES */}
          <div className="card-header clickable mt-3" onClick={() => toggleSection("lectures")}>👨‍🏫 Lectures</div>
          {activeSection === "lectures" && (
            <div className="card-body">
              <h5>Lectures</h5>
              {courses.map(c => (
                <div key={c.id} className="mb-2">{c.lecturer} - {c.name}</div>
              ))}
            </div>
          )}

          {/* RATINGS */}
          <div className="card-header clickable mt-3" onClick={() => toggleSection("ratings")}>⭐ Ratings</div>
          {activeSection === "ratings" && (
            <div className="card-body">
              {ratings.map(r => (
                <div key={r.id} className="mb-2">
                  {r.student} - {r.score} - {r.comment} ({classes.find(c => c.id === r.classId)?.name || "N/A"})
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </>
  );
};

export default PLDashboard;
