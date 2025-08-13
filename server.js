require('dotenv').config();
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

const app = express();
app.use(express.json());

// In-memory data stores
const users = [];
const events = [];

// Helper: send email (async)
async function sendEmail(to, subject, text) {
  // Configure your SMTP transport here
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
  await transporter.sendMail({ from: process.env.EMAIL_USER, to, subject, text });
}

// Middleware: authenticate JWT
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

// Middleware: check organizer role
function requireOrganizer(req, res, next) {
  const user = users.find(u => u.id === req.user.id);
  if (!user || user.role !== 'organizer') return res.sendStatus(403);
  next();
}

// Register
app.post('/register', async (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password || !role) return res.status(400).json({ message: 'Missing fields' });
  if (users.find(u => u.email === email)) return res.status(409).json({ message: 'User exists' });
  const hashed = await bcrypt.hash(password, 10);
  const user = { id: users.length + 1, email, password: hashed, role };
  users.push(user);
  // Send welcome email
  sendEmail(email, 'Welcome to Virtual Event Platform', 'Thank you for registering!').catch(console.error);
  res.status(201).json({ message: 'Registered successfully' });
});

// Login
app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ message: 'Invalid credentials' });
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ token });
});

// Get all events
app.get('/events', authenticateToken, (req, res) => {
  res.json(events);
});

// Create event (organizer only)
app.post('/events', authenticateToken, requireOrganizer, (req, res) => {
  const { title, date, time, description } = req.body;
  if (!title || !date || !time || !description) return res.status(400).json({ message: 'Missing fields' });
  const event = {
    id: events.length + 1,
    title,
    date,
    time,
    description,
    organizerId: req.user.id,
    participants: [],
  };
  events.push(event);
  res.status(201).json(event);
});

// Update event (organizer only)
app.put('/events/:id', authenticateToken, requireOrganizer, (req, res) => {
  const event = events.find(e => e.id === parseInt(req.params.id));
  if (!event) return res.status(404).json({ message: 'Event not found' });
  if (event.organizerId !== req.user.id) return res.status(403).json({ message: 'Not your event' });
  const { title, date, time, description } = req.body;
  if (title) event.title = title;
  if (date) event.date = date;
  if (time) event.time = time;
  if (description) event.description = description;
  res.json(event);
});

// Delete event (organizer only)
app.delete('/events/:id', authenticateToken, requireOrganizer, (req, res) => {
  const idx = events.findIndex(e => e.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ message: 'Event not found' });
  if (events[idx].organizerId !== req.user.id) return res.status(403).json({ message: 'Not your event' });
  events.splice(idx, 1);
  res.json({ message: 'Event deleted' });
});

// Register for event
app.post('/events/:id/register', authenticateToken, (req, res) => {
  const event = events.find(e => e.id === parseInt(req.params.id));
  if (!event) return res.status(404).json({ message: 'Event not found' });
  if (event.participants.includes(req.user.id)) return res.status(409).json({ message: 'Already registered' });
  event.participants.push(req.user.id);
  res.json({ message: 'Registered for event' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
