const events = require('../models/event');

exports.getAll = (req, res) => {
  res.json(events);
};

exports.create = (req, res) => {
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
};

exports.update = (req, res) => {
  const event = events.find(e => e.id === parseInt(req.params.id));
  if (!event) return res.status(404).json({ message: 'Event not found' });
  if (event.organizerId !== req.user.id) return res.status(403).json({ message: 'Not your event' });
  const { title, date, time, description } = req.body;
  if (title) event.title = title;
  if (date) event.date = date;
  if (time) event.time = time;
  if (description) event.description = description;
  res.json(event);
};

exports.delete = (req, res) => {
  const idx = events.findIndex(e => e.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ message: 'Event not found' });
  if (events[idx].organizerId !== req.user.id) return res.status(403).json({ message: 'Not your event' });
  events.splice(idx, 1);
  res.json({ message: 'Event deleted' });
};

exports.register = (req, res) => {
  const event = events.find(e => e.id === parseInt(req.params.id));
  if (!event) return res.status(404).json({ message: 'Event not found' });
  if (event.participants.includes(req.user.id)) return res.status(409).json({ message: 'Already registered' });
  event.participants.push(req.user.id);
  res.json({ message: 'Registered for event' });
};
