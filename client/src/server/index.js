const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "luct_reporting_system"
});

db.connect(err => {
  if (err) throw err;
  console.log("MySQL Connected!");
});

// Example backend routes
app.get("/api/students", (req, res) => {
  db.query("SELECT * FROM students", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get("/api/lectures", (req, res) => {
  db.query("SELECT * FROM lectures", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post("/api/lecture-report", (req, res) => {
  const { lectureId, studentId, reportText } = req.body;
  db.query(
    "INSERT INTO lecture_reports (lectureId, studentId, reportText) VALUES (?, ?, ?)",
    [lectureId, studentId, reportText],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Report submitted successfully!" });
    }
  );
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
