const jwt = require('jsonwebtoken');
const users = require('../models/user');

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

function requireOrganizer(req, res, next) {
  const user = users.find(u => u.id === req.user.id);
  if (!user || user.role !== 'organizer') return res.sendStatus(403);
  next();
}

module.exports = { authenticateToken, requireOrganizer };
