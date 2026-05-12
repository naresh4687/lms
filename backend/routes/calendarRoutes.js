const express = require('express');
const router = express.Router();
const { getEvents, createEvent, updateEvent, deleteEvent } = require('../controllers/calendarController');
const { protect, authorize } = require('../middleware/authMiddleware');

const facAdmin = [protect, authorize('faculty', 'admin')];

router.get('/', protect, getEvents);
router.post('/', ...facAdmin, createEvent);
router.put('/:id', ...facAdmin, updateEvent);
router.delete('/:id', ...facAdmin, deleteEvent);

module.exports = router;
