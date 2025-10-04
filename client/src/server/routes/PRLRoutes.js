const express = require("express");
const router = express.Router();
const db = require("../db");

// Get all reports
router.get("/reports", (req, res) => {
  db.query(
    `SELECT r.id, s.name AS student, l.name AS lecturer, r.title, r.content 
     FROM reports r
     JOIN students s ON r.student_id = s.id
     JOIN lecturers l ON r.lecturer_id = l.id`,
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});

// Add report
router.post("/reports", (req, res) => {
  const { student_id, lecturer_id, title, content } = req.body;
  db.query(
    "INSERT INTO reports (student_id, lecturer_id, title, content) VALUES (?, ?, ?, ?)",
    [student_id, lecturer_id, title, content],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "✅ Report added", id: result.insertId });
    }
  );
});

module.exports = router;
