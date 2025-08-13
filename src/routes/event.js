const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');

const { authenticateToken, requireOrganizer } = require('../middleware/auth');
const { validateEvent, validateEventId } = require('../middleware/validate');


router.get('/', authenticateToken, eventController.getAll);
router.post('/', authenticateToken, requireOrganizer, validateEvent, eventController.create);
router.put('/:id', authenticateToken, requireOrganizer, validateEventId, eventController.update);
router.delete('/:id', authenticateToken, requireOrganizer, validateEventId, eventController.delete);
router.post('/:id/register', authenticateToken, validateEventId, eventController.register);

module.exports = router;
