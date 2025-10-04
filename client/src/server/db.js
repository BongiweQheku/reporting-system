// server/db.js
const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",      // XAMPP MySQL runs locally
  user: "root",           // default XAMPP user
  password: "",           // blank unless you set one in phpMyAdmin
  database: "school_reports_system", // ✅ use the DB you already created
});

db.connect((err) => {
  if (err) {
    console.error("Database connection failed:", err.stack);
    return;
  }
  console.log("✅ Connected to MySQL database");
});

module.exports = db;
