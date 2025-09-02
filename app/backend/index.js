// app/backend/index.js
const express = require('express');
const mysql = require('mysql2/promise');
const app = express();
const port = process.env.PORT || 3000;

// MySQL config from environment
const DB_HOST = process.env.DB_HOST || 'mysql-service';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || 'example';
const DB_NAME = process.env.DB_NAME || 'namesdb';
const DB_PORT = process.env.DB_PORT || 3306;

// Default name for /api/hello
const MY_NAME = process.env.MY_NAME || 'AHMAD';

let pool;

// Middleware
app.use(express.json());

// Initialize DB pool
async function initDb() {
  pool = mysql.createPool({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    port: DB_PORT,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  // Test connection
  try {
    const [rows] = await pool.query('SELECT 1 + 1 AS solution');
    console.log('✅ DB connected, test:', rows[0]);
  } catch (err) {
    console.error('❌ DB connection failed:', err.message);
    process.exit(1);
  }
}

// ------------------- ROUTES -------------------

// GET: Fetch all names
app.get('/api/names', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name FROM names ORDER BY id ASC LIMIT 100');
    res.json(rows);
  } catch (err) {
    console.error('❌ Query error:', err);
    res.status(500).json({ error: 'DB query failed' });
  }
});

// POST: Add a new name
app.post('/api/names', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Name is required' });
    }
    const [result] = await pool.query('INSERT INTO names (name) VALUES (?)', [name.trim()]);
    res.status(201).json({ id: result.insertId, name: name.trim() });
  } catch (err) {
    console.error('❌ Insert error:', err);
    res.status(500).json({ error: 'DB insert failed' });
  }
});

// GET: /api/hello for frontend button
app.get('/api/hello', async (req, res) => {
  const queryName = req.query.name;
  const finalName = queryName && queryName.trim() ? queryName : MY_NAME;

  try {
    // Insert into DB
    await pool.query('INSERT INTO names (name) VALUES (?)', [finalName]);
    res.json({ name: finalName });
  } catch (err) {
    console.error('❌ DB Error in /api/hello:', err.message);
    res.status(500).json({ error: 'Database error' });
  }
});

// Root route
app.get('/', (_req, res) => {
  res.send('Backend is running. Use /api/hello or /api/names');
});

// Start server
app.listen(port, async () => {
  await initDb();
  console.log(`🚀 Backend listening at http://0.0.0.0:${port}`);
});
