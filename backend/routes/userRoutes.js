const r = require('express').Router();
const User = require('../models/User');
const { protect, authorize } = require('../middleware/authMiddleware');
r.get('/students', protect, authorize('faculty','admin'), async (req,res) => {
  try {
    const f = { role:'student', isActive:true };
    if (req.query.year) f.year = req.query.year;
    const students = await User.find(f).select('-password').sort('rollNo');
    res.json({ success:true, students });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});
r.get('/faculty', protect, async (req,res) => {
  try {
    const faculty = await User.find({ role:'faculty', isActive:true }).select('-password');
    res.json({ success:true, faculty });
  } catch(e){ res.status(500).json({ success:false, message:e.message }); }
});
module.exports = r;
