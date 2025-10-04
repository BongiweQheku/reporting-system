// src/App.js
import React from "react";
import { Routes, Route } from "react-router-dom";

import Login from "./components/Login";
import ProtectedRoute from "./components/ProtectedRoute";

import StudentDashboard from "./components/StudentDashboard";
import LecturerDashboard from "./components/LecturerDashboard";
import PRLDashboard from "./components/PRLDashboard";
import PLDashboard from "./components/PLDashboard";
import LectureReportForm from "./components/LectureReportForm";

import "./App.css";

function App() {
  return (
    <Routes>
      {/* Login */}
      <Route path="/" element={<Login />} />

      {/* Student Dashboard */}
      <Route
        path="/student"
        element={
          <ProtectedRoute role="student">
            <StudentDashboard />
          </ProtectedRoute>
        }
      />

      {/* Lecturer Dashboard with nested lecture report */}
      <Route
        path="/lecturer/*"
        element={
          <ProtectedRoute role="lecturer">
            <LecturerDashboard />
          </ProtectedRoute>
        }
      >
        {/* Nested route for lecture report */}
        <Route path="report" element={<LectureReportForm />} />
      </Route>

      {/* PRL Dashboard */}
      <Route
        path="/prl"
        element={
          <ProtectedRoute role="prl">
            <PRLDashboard />
          </ProtectedRoute>
        }
      />

      {/* PL Dashboard */}
      <Route
        path="/pl"
        element={
          <ProtectedRoute role="pl">
            <PLDashboard />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Login />} />
    </Routes>
  );
}

export default App;
