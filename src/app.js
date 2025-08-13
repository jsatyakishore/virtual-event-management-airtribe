require('dotenv').config();
const express = require('express');
const app = express();
app.use(express.json());

const userRoutes = require('./routes/user');
const eventRoutes = require('./routes/event');

app.use('/', userRoutes);
app.use('/events', eventRoutes);

module.exports = app;
