// Major Project/ frontend/server.ts
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('database.db');

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT,
    email TEXT UNIQUE,
    password TEXT
  );

  CREATE TABLE IF NOT EXISTS reset_tokens (
    email TEXT,
    token TEXT PRIMARY KEY,
    expires INTEGER
  );

  CREATE TABLE IF NOT EXISTS chapters (
    id TEXT PRIMARY KEY,
    title TEXT,
    extractedText TEXT,
    userId TEXT,
    uploadDate TEXT
  );

  -- Insert a default user for testing
  INSERT OR IGNORE INTO users (id, name, email, password) 
  VALUES ('admin-id', 'Admin User', 'admin@example.com', 'password');
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Auth Routes
  app.post('/api/auth/signup', (req, res) => {
    const { name, email, password } = req.body;
    const id = Math.random().toString(36).substring(7);
    try {
      db.prepare('INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)').run(id, name, email, password);
      res.json({ user: { id, name, email }, token: 'mock-token' });
    } catch (e) {
      res.status(400).json({ error: 'User already exists' });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE email = ? AND password = ?').get(email, password) as any;
    if (user) {
      res.json({ user: { id: user.id, name: user.name, email: user.email }, token: 'mock-token' });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  });

  app.post('/api/auth/request-reset', (req, res) => {
    const { email } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const expires = Date.now() + 3600000; // 1 hour
    db.prepare('INSERT OR REPLACE INTO reset_tokens (email, token, expires) VALUES (?, ?, ?)').run(email, token, expires);
    
    // In a real app, you would send an email here.
    console.log(`Password reset requested for ${email}. Token: ${token}`);
    res.json({ message: 'Reset link sent to your email', token }); // Token included for demo purposes
  });

  app.post('/api/auth/reset-password', (req, res) => {
    const { token, password } = req.body;
    const resetRequest = db.prepare('SELECT * FROM reset_tokens WHERE token = ?').get(token) as any;
    
    if (!resetRequest) {
      return res.status(400).json({ error: 'Invalid token' });
    }
    
    if (resetRequest.expires < Date.now()) {
      db.prepare('DELETE FROM reset_tokens WHERE token = ?').run(token);
      return res.status(400).json({ error: 'Token expired' });
    }
    
    db.prepare('UPDATE users SET password = ? WHERE email = ?').run(password, resetRequest.email);
    db.prepare('DELETE FROM reset_tokens WHERE token = ?').run(token);
    
    res.json({ message: 'Password reset successful' });
  });

  // Chapter Routes
  app.post('/api/upload/chapter', (req, res) => {
    // Mocking file upload for now as we don't have multer configured yet
    const id = Math.random().toString(36).substring(7);
    const title = "New Chapter";
    const extractedText = "This is the extracted text from the uploaded file. It contains information about Neural Networks and Deep Learning concepts.";
    const uploadDate = new Date().toISOString();
    
    db.prepare('INSERT INTO chapters (id, title, extractedText, uploadDate) VALUES (?, ?, ?, ?)').run(id, title, extractedText, uploadDate);
    
    res.json({ id, title, extractedText, uploadDate });
  });

  app.post('/api/summaries/generate', (req, res) => {
    res.json({
      chapterId: req.body.chapterId,
      summary: 'Neural networks are a series of algorithms that endeavor to recognize underlying relationships in a set of data through a process that mimics the way the human brain operates.',
      keyNotes: [
        'Inspired by biological neural networks',
        'Consists of input, hidden, and output layers',
        'Weights and biases are adjusted during training'
      ],
      importantConcepts: ['Activation Functions', 'Gradient Descent', 'Backpropagation']
    });
  });

  app.post('/api/questions/generate', (req, res) => {
    const { difficulty } = req.body;
    res.json([
      { id: '1', text: 'What is a neuron?', type: 'MCQ', difficulty, options: ['Cell', 'Atom', 'Bit', 'Wave'], correctAnswer: 'Cell' },
      { id: '2', text: 'Explain Backpropagation.', type: 'Short', difficulty },
      { id: '3', text: 'Discuss AI Ethics.', type: 'Long', difficulty }
    ]);
  });

  app.post('/api/test/generate', (req, res) => {
    const { marks } = req.body;
    res.json({
      id: 'test-' + Math.random().toString(36).substring(7),
      title: 'Neural Networks Assessment',
      marks,
      generatedAt: new Date().toISOString(),
      questions: [
        { id: '1', text: 'Define ANN.', type: 'Short', difficulty: 'Easy' },
        { id: '2', text: 'Explain Gradient Descent.', type: 'Long', difficulty: 'Moderate' }
      ]
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
