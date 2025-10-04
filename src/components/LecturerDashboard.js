// src/components/DashboardLecturer.js
import React, { useState, useEffect } from "react"; // merged duplicate useState import
import Navbar from "./Navbar";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import LectureReportForm from "./LectureReportForm"; // <- Imported
import axios from "axios";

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
  
  // --- Reports fetched from API ---
  const [reports, setReports] = useState([]);

  // --- Fetch reports from backend API ---
  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/reports"); // <-- your backend endpoint
        setReports(response.data);
      } catch (error) {
        console.error("Error fetching reports:", error);
      }
    };

    fetchReports();
  }, []);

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

    // Lecture Reports sheet (from API)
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
    saveAs(
      new Blob([wbout], { type: "application/octet-stream" }),
      "LecturerDashboard.xlsx"
    );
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
              {/* ...rest of classes section remains unchanged */}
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
              <LectureReportForm reports={reports} />
            </div>
          )}

          {/* ...monitoring and ratings sections remain unchanged */}
        </div>
      </div>
    </>
  );
};

export default DashboardLecturer;
