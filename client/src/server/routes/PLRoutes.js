const express = require("express");
const router = express.Router();
const db = require("./db");

// Get all classes
router.get("/classes", (req, res) => {
  db.query("SELECT * FROM classes", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Add class
router.post("/classes", (req, res) => {
  const { name } = req.body;
  db.query("INSERT INTO classes (name) VALUES (?)", [name], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "✅ Class added", id: result.insertId });
  });
});

// Update class
router.put("/classes/:id", (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  db.query("UPDATE classes SET name = ? WHERE id = ?", [name, id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "✅ Class updated" });
  });
});

// Delete class
router.delete("/classes/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM classes WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "✅ Class deleted" });
  });
});

module.exports = router;
