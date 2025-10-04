// server.js - Main server file
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'your-secret-key-change-this-in-production';

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'luct_reporting'
});

// Test the connection
db.connect((err) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
    console.error('Make sure XAMPP MySQL is running!');
    return;
  }
  console.log('✅ Connected to MySQL database successfully!');
});

// Promisify database queries
const query = (sql, params) => {
  return new Promise((resolve, reject) => {
    db.query(sql, params, (err, results) => {
      if (err) reject(err);
      else resolve(results);
    });
  });
};

// ============= AUTH MIDDLEWARE =============
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
};

// ============= AUTH ROUTES =============

// Register User
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password, user_type, first_name, last_name, phone } = req.body;
    
    // Hash password
    const password_hash = await bcrypt.hash(password, 10);
    
    const sql = `INSERT INTO users (username, email, password_hash, user_type, first_name, last_name, phone) 
                 VALUES (?, ?, ?, ?, ?, ?, ?)`;
    
    const result = await query(sql, [username, email, password_hash, user_type, first_name, last_name, phone]);
    
    res.status(201).json({ 
      message: 'User registered successfully',
      user_id: result.insertId 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ====================== LOGIN ROUTE ======================
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("🔎 Login attempt:", email);

    // 1️⃣ Find user by email
    const sql = 'SELECT * FROM users WHERE email = ? AND is_active = TRUE';
    const users = await query(sql, [email]);

    if (users.length === 0) {
      console.log("❌ No user found with email:", email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = users[0];
    let isValidPassword = false;

    // 2️⃣ Check hashed password
    if (user.password_hash && user.password_hash.startsWith("$2b$")) {
      try {
        isValidPassword = await bcrypt.compare(password, user.password_hash);
      } catch (err) {
        console.log("⚠️ Bcrypt error:", err.message);
        isValidPassword = false;
      }
    }

    // 3️⃣ If not hashed, allow plain text match
    if (!isValidPassword && user.password_hash === password) {
      isValidPassword = true;
    }

    if (!isValidPassword) {
      console.log("❌ Password mismatch for:", email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // 4️⃣ Create JWT token
    const token = jwt.sign(
      {
        user_id: user.user_id,
        email: user.email,
        user_type: user.user_type,
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    console.log("✅ Login success:", user.email);

    // 5️⃣ Send response
    res.json({
      token,
      user: {
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        user_type: user.user_type,
        first_name: user.first_name,
        last_name: user.last_name,
      },
    });
  } catch (error) {
    console.error("🔥 Login error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

// ============= LECTURE REPORTS ROUTES =============

// Submit Lecture Report (REMOVED authenticateToken for testing)
app.post('/api/reports', async (req, res) => {
  try {
    const {
      class_id,
      week_of_reporting,
      date_of_lecture,
      scheduled_time,
      venue_id,
      venue_other,
      actual_students_present,
      topic_taught,
      learning_outcomes,
      recommendations
    } = req.body;
    
    // For testing without auth, use a default lecturer_id
    const lecturer_id = 1; // You can change this to any valid user_id from your users table
    
    const sql = `INSERT INTO lecture_reports 
                 (class_id, lecturer_id, week_of_reporting, date_of_lecture, scheduled_time, 
                  venue_id, venue_other, actual_students_present, topic_taught, 
                  learning_outcomes, recommendations, status) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'submitted')`;
    
    const result = await query(sql, [
      class_id, lecturer_id, week_of_reporting, date_of_lecture, scheduled_time,
      venue_id, venue_other, actual_students_present, topic_taught,
      learning_outcomes, recommendations
    ]);
    
    res.status(201).json({
      message: 'Report submitted successfully',
      report_id: result.insertId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get All Reports (REMOVED authenticateToken)
app.get('/api/reports', async (req, res) => {
  try {
    const { lecturer_id, class_id, status, start_date, end_date } = req.query;
    
    let sql = `
      SELECT lr.*, 
             u.first_name, u.last_name,
             c.class_name, co.course_name, co.course_code,
             v.venue_name, v.building
      FROM lecture_reports lr
      JOIN users u ON lr.lecturer_id = u.user_id
      JOIN classes c ON lr.class_id = c.class_id
      JOIN courses co ON c.course_id = co.course_id
      LEFT JOIN venues v ON lr.venue_id = v.venue_id
      WHERE 1=1
    `;
    
    const params = [];
    
    if (lecturer_id) {
      sql += ' AND lr.lecturer_id = ?';
      params.push(lecturer_id);
    }
    
    if (class_id) {
      sql += ' AND lr.class_id = ?';
      params.push(class_id);
    }
    
    if (status) {
      sql += ' AND lr.status = ?';
      params.push(status);
    }
    
    if (start_date) {
      sql += ' AND lr.date_of_lecture >= ?';
      params.push(start_date);
    }
    
    if (end_date) {
      sql += ' AND lr.date_of_lecture <= ?';
      params.push(end_date);
    }
    
    sql += ' ORDER BY lr.date_of_lecture DESC';
    
    const reports = await query(sql, params);
    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Single Report (REMOVED authenticateToken)
app.get('/api/reports/:id', async (req, res) => {
  try {
    const sql = `
      SELECT lr.*, 
             u.first_name, u.last_name, u.email,
             c.class_name, c.total_registered_students,
             co.course_name, co.course_code,
             v.venue_name, v.building
      FROM lecture_reports lr
      JOIN users u ON lr.lecturer_id = u.user_id
      JOIN classes c ON lr.class_id = c.class_id
      JOIN courses co ON c.course_id = co.course_id
      LEFT JOIN venues v ON lr.venue_id = v.venue_id
      WHERE lr.report_id = ?
    `;
    
    const reports = await query(sql, [req.params.id]);
    
    if (reports.length === 0) {
      return res.status(404).json({ error: 'Report not found' });
    }
    
    res.json(reports[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update Report
app.put('/api/reports/:id', authenticateToken, async (req, res) => {
  try {
    const {
      week_of_reporting,
      date_of_lecture,
      scheduled_time,
      venue_id,
      actual_students_present,
      topic_taught,
      learning_outcomes,
      recommendations
    } = req.body;
    
    const sql = `UPDATE lecture_reports 
                 SET week_of_reporting = ?, date_of_lecture = ?, scheduled_time = ?,
                     venue_id = ?, actual_students_present = ?, topic_taught = ?,
                     learning_outcomes = ?, recommendations = ?
                 WHERE report_id = ? AND lecturer_id = ?`;
    
    await query(sql, [
      week_of_reporting, date_of_lecture, scheduled_time, venue_id,
      actual_students_present, topic_taught, learning_outcomes, recommendations,
      req.params.id, req.user.user_id
    ]);
    
    res.json({ message: 'Report updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============= CLASSES ROUTES =============

// Get Classes for Lecturer
app.get('/api/classes/lecturer/:lecturer_id', authenticateToken, async (req, res) => {
  try {
    const sql = `
      SELECT c.*, co.course_name, co.course_code, p.program_name
      FROM classes c
      JOIN lecturer_assignments la ON c.class_id = la.class_id
      JOIN courses co ON c.course_id = co.course_id
      JOIN programs p ON co.program_id = p.program_id
      WHERE la.lecturer_id = ? AND la.is_active = TRUE
    `;
    
    const classes = await query(sql, [req.params.lecturer_id]);
    res.json(classes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get All Classes (REMOVED authenticateToken)
app.get('/api/classes', async (req, res) => {
  try {
    const sql = `
      SELECT c.*, co.course_name, co.course_code, 
             p.program_name, f.faculty_name
      FROM classes c
      JOIN courses co ON c.course_id = co.course_id
      JOIN programs p ON co.program_id = p.program_id
      JOIN faculties f ON p.faculty_id = f.faculty_id
      ORDER BY c.academic_year DESC, c.semester DESC
    `;
    
    const classes = await query(sql);
    res.json(classes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============= VENUES ROUTES =============

// Get All Venues (REMOVED authenticateToken)
app.get('/api/venues', async (req, res) => {
  try {
    const sql = 'SELECT * FROM venues WHERE is_available = TRUE ORDER BY venue_name';
    const venues = await query(sql);
    res.json(venues);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============= FEEDBACK ROUTES =============

// Add Feedback to Report (PRL)
app.post('/api/reports/:id/feedback', authenticateToken, async (req, res) => {
  try {
    const { feedback_text, rating } = req.body;
    const report_id = req.params.id;
    const reviewer_id = req.user.user_id;
    
    const sql = `INSERT INTO report_feedback (report_id, reviewer_id, feedback_text, rating)
                 VALUES (?, ?, ?, ?)`;
    
    const result = await query(sql, [report_id, reviewer_id, feedback_text, rating]);
    
    // Update report status
    await query('UPDATE lecture_reports SET status = ? WHERE report_id = ?', ['reviewed', report_id]);
    
    res.status(201).json({
      message: 'Feedback added successfully',
      feedback_id: result.insertId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Feedback for Report
app.get('/api/reports/:id/feedback', authenticateToken, async (req, res) => {
  try {
    const sql = `
      SELECT rf.*, u.first_name, u.last_name, u.user_type
      FROM report_feedback rf
      JOIN users u ON rf.reviewer_id = u.user_id
      WHERE rf.report_id = ?
      ORDER BY rf.feedback_date DESC
    `;
    
    const feedback = await query(sql, [req.params.id]);
    res.json(feedback);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============= DASHBOARD/STATS ROUTES =============

// Get Lecturer Dashboard Stats
app.get('/api/dashboard/lecturer/:lecturer_id', authenticateToken, async (req, res) => {
  try {
    const lecturer_id = req.params.lecturer_id;
    
    // Total reports
    const totalReports = await query(
      'SELECT COUNT(*) as count FROM lecture_reports WHERE lecturer_id = ?',
      [lecturer_id]
    );
    
    // Average attendance
    const avgAttendance = await query(`
      SELECT AVG((actual_students_present / c.total_registered_students) * 100) as avg_rate
      FROM lecture_reports lr
      JOIN classes c ON lr.class_id = c.class_id
      WHERE lr.lecturer_id = ?
    `, [lecturer_id]);
    
    // Recent reports
    const recentReports = await query(`
      SELECT lr.*, c.class_name, co.course_name
      FROM lecture_reports lr
      JOIN classes c ON lr.class_id = c.class_id
      JOIN courses co ON c.course_id = co.course_id
      WHERE lr.lecturer_id = ?
      ORDER BY lr.date_of_lecture DESC
      LIMIT 5
    `, [lecturer_id]);
    
    res.json({
      total_reports: totalReports[0].count,
      avg_attendance_rate: avgAttendance[0].avg_rate || 0,
      recent_reports: recentReports
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});