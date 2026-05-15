// server.js
const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'data.json');

app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// Database init
const ensureDB = async () => {
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.writeFile(DB_PATH, JSON.stringify([], null, 2));
  }
};

// POST: Submit Form
app.post('/api/submit', async (req, res) => {
  const { name, age, class: studentClass } = req.body;
  if (!name || !age || !studentClass) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const entry = {
    id: Date.now(),
    name,
    age: Number(age),
    class: studentClass,
    submittedAt: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
  };

  try {
    await ensureDB();
    const data = JSON.parse(await fs.readFile(DB_PATH, 'utf-8'));
    data.push(entry);
    await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
    res.status(200).json({ success: true, entry });
  } catch (err) {
    res.status(500).json({ error: 'Database write failed' });
  }
});

// GET: Fetch History
app.get('/api/history', async (req, res) => {
  try {
    await ensureDB();
    const data = JSON.parse(await fs.readFile(DB_PATH, 'utf-8'));
    res.status(200).json(data.reverse()); // Newest first
  } catch {
    res.status(500).json({ error: 'Failed to read database' });
  }
});

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));