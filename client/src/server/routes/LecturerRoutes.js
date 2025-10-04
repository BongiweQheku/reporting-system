const express = require("express");
const router = express.Router();
const db = require("../db");

// Get all lecturers
router.get("/", (req, res) => {
  db.query("SELECT * FROM lecturers", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Get single lecturer
router.get("/:id", (req, res) => {
  const { id } = req.params;
  db.query("SELECT * FROM lecturers WHERE id = ?", [id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results[0]);
  });
});

// Add lecturer
router.post("/", (req, res) => {
  const { name, email } = req.body;
  db.query(
    "INSERT INTO lecturers (name, email) VALUES (?, ?)",
    [name, email],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "✅ Lecturer added", id: result.insertId });
    }
  );
});

// Update lecturer
router.put("/:id", (req, res) => {
  const { id } = req.params;
  const { name, email } = req.body;
  db.query(
    "UPDATE lecturers SET name = ?, email = ? WHERE id = ?",
    [name, email, id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "✅ Lecturer updated" });
    }
  );
});

// Delete lecturer
router.delete("/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM lecturers WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "✅ Lecturer deleted" });
  });
});

module.exports = router;
