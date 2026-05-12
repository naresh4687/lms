const express = require('express');
const router = express.Router();
const { getTimetable, updateTimetable, uploadTimetable } = require('../controllers/timetableController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

const facAdmin = [protect, authorize('faculty', 'admin')];

router.get('/debug/all', async (req, res) => {
  try {
    const Timetable = require('../models/Timetable');
    const all = await Timetable.find({});
    res.json(all);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/', protect, getTimetable);
router.put('/', ...facAdmin, updateTimetable);
router.post('/upload', ...facAdmin, upload.single('timetableFile'), uploadTimetable);

module.exports = router;
