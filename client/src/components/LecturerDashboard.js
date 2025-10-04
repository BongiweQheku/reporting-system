// src/components/DashboardLecturer.js
import React, { useState } from "react";
import Navbar from "./Navbar";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import LectureReportForm from "./LectureReportForm"; // <- Imported


const DashboardLecturer = () => {
  const [activeSection, setActiveSection] = useState(null);

  // --- Sample data ---
  const [classes, setClasses] = useState([
    {
      id: 1,
      name: "Math 101",
      code: "MATH101",
      faculty: "Science",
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
      students: [
        { id: 21, name: "Charlie", progress: "90%", attendance: "7/7" },
      ],
    },
  ]);
  const [reports, setReports] = useState([
  {
    id: 1,
    classId: 1,
    title: "Midterm summary",
    body: "Students performed OK overall.",
  },
]);


  const [ratings, setRatings] = useState([
    {
      id: 1,
      student: "Alice",
      score: "Excellent",
      comment: "Great engagement",
      classId: 1,
    },
  ]);

  // --- Temporary form states for classes, monitoring, and ratings ---
  const [newClassName, setNewClassName] = useState("");
  const [newClassCode, setNewClassCode] = useState("");
  const [newClassFaculty, setNewClassFaculty] = useState("");
  const [monitorClassId, setMonitorClassId] = useState(classes[0]?.id || null);
  const [newStudentName, setNewStudentName] = useState("");
  const [studentProgress, setStudentProgress] = useState("");
  const [studentAttendance, setStudentAttendance] = useState("");
  const [ratingClassId, setRatingClassId] = useState(classes[0]?.id || null);
  const [ratingStudentName, setRatingStudentName] = useState("");
  const [ratingScore, setRatingScore] = useState("Good");
  const [ratingComment, setRatingComment] = useState("");

  const toggleSection = (section) => {
    setActiveSection(activeSection === section ? null : section);
  };

  // --- Excel Export ---
  const handleDownloadExcel = () => {
    const wb = XLSX.utils.book_new();

    // Classes sheet
    const classData = classes.map((c) => ({
      ID: c.id,
      Name: c.name,
      Code: c.code,
      Faculty: c.faculty || "N/A",
      Students: c.students.length,
    }));
    const wsClasses = XLSX.utils.json_to_sheet(classData);
    XLSX.utils.book_append_sheet(wb, wsClasses, "Classes");

    // Students sheet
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
    const wsStudents = XLSX.utils.json_to_sheet(studentData);
    XLSX.utils.book_append_sheet(wb, wsStudents, "Students");
    // --- Excel Export for LectureReportForm reports ---
const lectureReportsData = reports.map((r) => ({
  ID: r.id,
  Title: r.title,
  Body: r.body,
  Class: classes.find((c) => c.id === r.classId)?.name || "N/A",
}));
XLSX.utils.book_append_sheet(
  wb,
  XLSX.utils.json_to_sheet(lectureReportsData),
  "LectureReports"
);

    // Ratings sheet
    const ratingData = ratings.map((r) => ({
      Student: r.student,
      Score: r.score,
      Comment: r.comment,
      Class: classes.find((c) => c.id === r.classId)?.name || "N/A",
    }));
    const wsRatings = XLSX.utils.json_to_sheet(ratingData);
    XLSX.utils.book_append_sheet(wb, wsRatings, "Ratings");

    // Save file
    const wbout = XLSX.write(wb, { type: "array", bookType: "xlsx" });
    saveAs(new Blob([wbout], { type: "application/octet-stream" }), "LecturerDashboard.xlsx");
  };

  // --- Classes handlers ---
  const handleAddClass = () => {
    if (!newClassName.trim() || !newClassCode.trim() || !newClassFaculty.trim())
      return alert("Provide class name, code, and faculty");
    const id = Date.now();
    setClasses([
      ...classes,
      {
        id,
        name: newClassName.trim(),
        code: newClassCode.trim(),
        faculty: newClassFaculty.trim(),
        students: [],
      },
    ]);
    setNewClassName("");
    setNewClassCode("");
    setNewClassFaculty("");
    alert("Class added");
  };

  const handleRemoveClass = (id) => {
    if (!window.confirm("Remove this class?")) return;
    setClasses(classes.filter((c) => c.id !== id));
    setRatings(ratings.filter((r) => r.classId !== id));
  };

  // --- Monitoring handlers ---
  const handleAddStudent = () => {
    if (!monitorClassId || !newStudentName.trim())
      return alert("Enter student name and pick class");
    setClasses(
      classes.map((c) =>
        c.id === monitorClassId
          ? {
              ...c,
              students: [
                ...c.students,
                {
                  id: Date.now(),
                  name: newStudentName.trim(),
                  progress: studentProgress || "",
                  attendance: studentAttendance || "",
                },
              ],
            }
          : c
      )
    );
    setNewStudentName("");
    setStudentProgress("");
    setStudentAttendance("");
  };

  const handleUpdateStudent = (classId, studentId, field, value) => {
    setClasses(
      classes.map((c) => {
        if (c.id !== classId) return c;
        return {
          ...c,
          students: c.students.map((s) =>
            s.id === studentId ? { ...s, [field]: value } : s
          ),
        };
      })
    );
  };

  const handleRemoveStudent = (classId, studentId) => {
    setClasses(
      classes.map((c) =>
        c.id === classId
          ? { ...c, students: c.students.filter((s) => s.id !== studentId) }
          : c
      )
    );
  };

  // --- Ratings handlers ---
  const handleAddRating = () => {
    if (!ratingClassId || !ratingStudentName.trim() || !ratingScore)
      return alert("Fill rating fields");
    setRatings([
      ...ratings,
      {
        id: Date.now(),
        student: ratingStudentName.trim(),
        score: ratingScore,
        comment: ratingComment.trim(),
        classId: ratingClassId,
      },
    ]);
    setRatingStudentName("");
    setRatingComment("");
    setRatingScore("Good");
    alert("Rating added");
  };

  const handleRemoveRating = (id) => {
    setRatings(ratings.filter((r) => r.id !== id));
  };

  return (
    <>
      <Navbar />
      <div className="container mt-4">
        <h2> Lecturer Dashboard</h2>
        <button className="btn btn-success mb-3" onClick={handleDownloadExcel}>
          📥 Download Excel
        </button>

        <div className="card p-3 mt-3">
          {/* CLASSES */}
          <div
            className="card-header clickable"
            onClick={() => toggleSection("classes")}
          >
            Classes
          </div>
          {activeSection === "classes" && (
            <div className="card-body">
              <h5>Manage Classes</h5>
              <ul className="list-group mb-3">
                {classes.map((c) => (
                  <li
                    key={c.id}
                    className="list-group-item d-flex justify-content-between align-items-start"
                  >
                    <div>
                      <strong>{c.name}</strong>{" "}
                      <small className="text-muted">({c.code})</small>
                      <div className="small">Faculty: {c.faculty}</div>
                      <div className="small">Students: {c.students.length}</div>
                    </div>
                    <div>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleRemoveClass(c.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
                {classes.length === 0 && (
                  <li className="list-group-item">No classes yet</li>
                )}
              </ul>
              <div className="row g-2">
                <div className="col-md-4">
                  <input
                    className="form-control"
                    placeholder="Faculty / Department"
                    value={newClassFaculty}
                    onChange={(e) => setNewClassFaculty(e.target.value)}
                  />
                </div>
                <div className="col-md-4">
                  <input
                    className="form-control"
                    placeholder="Class name"
                    value={newClassName}
                    onChange={(e) => setNewClassName(e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <input
                    className="form-control"
                    placeholder="Code (e.g. MATH101)"
                    value={newClassCode}
                    onChange={(e) => setNewClassCode(e.target.value)}
                  />
                </div>
                <div className="col-md-1">
                  <button
                    className="btn btn-primary w-100"
                    onClick={handleAddClass}
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* LECTURE REPORT FORM */}
          <div
            className="card-header clickable mt-3"
            onClick={() => toggleSection("lectureReport")}
          >
            📝 Lecturer Reporting Form
          </div>
          {activeSection === "lectureReport" && (
            <div className="card-body">
              <LectureReportForm />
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
              <h5>Student Monitoring (progress & attendance)</h5>
              <div className="mb-3">
                <label className="form-label">Select class to manage</label>
                <select
                  className="form-select"
                  value={monitorClassId || ""}
                  onChange={(e) => setMonitorClassId(Number(e.target.value))}
                >
                  <option value="">-- choose class --</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.code})
                    </option>
                  ))}
                </select>
              </div>

              {monitorClassId ? (
                <>
                  <h6>Students</h6>
                  <ul className="list-group mb-3">
                    {classes
                      .find((c) => c.id === monitorClassId)
                      ?.students.map((s) => (
                        <li key={s.id} className="list-group-item">
                          <div className="mb-2">
                            <strong>{s.name}</strong>
                          </div>
                          <div className="row g-2">
                            <div className="col-md-5">
                              <input
                                className="form-control"
                                value={s.progress}
                                onChange={(e) =>
                                  handleUpdateStudent(
                                    monitorClassId,
                                    s.id,
                                    "progress",
                                    e.target.value
                                  )
                                }
                                placeholder="Progress e.g., 80%"
                              />
                            </div>
                            <div className="col-md-5">
                              <input
                                className="form-control"
                                value={s.attendance}
                                onChange={(e) =>
                                  handleUpdateStudent(
                                    monitorClassId,
                                    s.id,
                                    "attendance",
                                    e.target.value
                                  )
                                }
                                placeholder="Attendance e.g., 6/7"
                              />
                            </div>
                            <div className="col-md-2">
                              <button
                                className="btn btn-sm btn-outline-danger w-100"
                                onClick={() =>
                                  handleRemoveStudent(monitorClassId, s.id)
                                }
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </li>
                      ))}
                    {classes.find((c) => c.id === monitorClassId)?.students
                      .length === 0 && (
                      <li className="list-group-item">No students</li>
                    )}
                  </ul>

                  <h6>Add Student</h6>
                  <div className="row g-2 mb-3">
                    <div className="col-md-4">
                      <input
                        className="form-control"
                        placeholder="Student name"
                        value={newStudentName}
                        onChange={(e) => setNewStudentName(e.target.value)}
                      />
                    </div>
                    <div className="col-md-3">
                      <input
                        className="form-control"
                        placeholder="Progress e.g., 50%"
                        value={studentProgress}
                        onChange={(e) => setStudentProgress(e.target.value)}
                      />
                    </div>
                    <div className="col-md-3">
                      <input
                        className="form-control"
                        placeholder="Attendance e.g., 5/6"
                        value={studentAttendance}
                        onChange={(e) => setStudentAttendance(e.target.value)}
                      />
                    </div>
                    <div className="col-md-2">
                      <button
                        className="btn btn-primary w-100"
                        onClick={handleAddStudent}
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-muted">Pick a class to manage monitoring</div>
              )}
            </div>
          )}

          {/* RATINGS */}
          <div
            className="card-header clickable mt-3"
            onClick={() => toggleSection("rating")}
          >
            ⭐ Ratings
          </div>
          {activeSection === "rating" && (
            <div className="card-body">
              <h5>View / Add Ratings</h5>
              <div className="mb-3">
                <label className="form-label">Select class</label>
                <select
                  className="form-select"
                  value={ratingClassId || ""}
                  onChange={(e) => setRatingClassId(Number(e.target.value))}
                >
                  <option value="">-- choose class --</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="row g-2 mb-2">
                <div className="col-md-4">
                  <input
                    className="form-control"
                    placeholder="Student name"
                    value={ratingStudentName}
                    onChange={(e) => setRatingStudentName(e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <select
                    className="form-select"
                    value={ratingScore}
                    onChange={(e) => setRatingScore(e.target.value)}
                  >
                    <option value="Excellent">Excellent</option>
                    <option value="Good">Good</option>
                    <option value="Average">Average</option>
                    <option value="Poor">Poor</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <input
                    className="form-control"
                    placeholder="Comment (optional)"
                    value={ratingComment}
                    onChange={(e) => setRatingComment(e.target.value)}
                  />
                </div>
                <div className="col-md-1">
                  <button
                    className="btn btn-primary w-100"
                    onClick={handleAddRating}
                  >
                    Add
                  </button>
                </div>
              </div>

              <h6>Ratings List</h6>
              <ul className="list-group">
                {ratings
                  .filter((r) => !ratingClassId || r.classId === ratingClassId)
                  .map((r) => (
                    <li
                      key={r.id}
                      className="list-group-item d-flex justify-content-between align-items-start"
                    >
                      <div>
                        <strong>{r.student}</strong>{" "}
                        <small className="text-muted">
                          (
                          {classes.find((c) => c.id === r.classId)?.name ||
                            "unknown"}
                          )
                        </small>
                        <div className="small">
                          {r.score} — {r.comment}
                        </div>
                      </div>
                      <div>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleRemoveRating(r.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </li>
                  ))}
                {ratings.length === 0 && (
                  <li className="list-group-item">No ratings</li>
                )}
              </ul>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default DashboardLecturer;

 
            
