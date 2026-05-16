const { Message, Timetable, Result, Notification } = require('../models/index');
const User = require('../models/User');

// ── Messages ────────────────────────────────────────────────────────────────
exports.getContacts = async (req, res) => {
  try {
    const filter = req.user.role === 'faculty' ? { role:'student', isActive:true } : { role:'faculty', isActive:true };
    const contacts = await User.find(filter).select('name email rollNo year department avatar');
    res.json({ success:true, contacts });
  } catch(e) { res.status(500).json({ success:false, message:e.message }); }
};

exports.getMessages = async (req, res) => {
  try {
    const roomId = [req.user._id.toString(), req.params.userId].sort().join('_');
    const messages = await Message.find({ roomId }).populate('sender','name role').sort('createdAt');
    await Message.updateMany({ roomId, receiver:req.user._id, isRead:false }, { isRead:true, readAt:new Date() });
    res.json({ success:true, messages });
  } catch(e) { res.status(500).json({ success:false, message:e.message }); }
};

exports.sendMessage = async (req, res) => {
  try {
    const receiver = await User.findById(req.params.userId);
    if (!receiver) return res.status(404).json({ success:false, message:'User not found' });
    if (req.user.role==='student' && receiver.role==='student')
      return res.status(403).json({ success:false, message:'Students cannot message other students' });
    const roomId = [req.user._id.toString(), req.params.userId].sort().join('_');
    const message = await Message.create({ sender:req.user._id, receiver:req.params.userId, roomId, content:req.body.content });
    await message.populate('sender','name role');
    
    const io = req.app.get('io');
    io.to(roomId).emit('receive_message', message);

    // Create and emit notification for message
    const notification = await Notification.create({
      recipient: req.params.userId,
      sender: req.user._id,
      title: 'New Message',
      message: `You have a new message from ${req.user.name}`,
      type: 'message',
      link: '/messages'
    });
    io.to(`user_${req.params.userId}`).emit('new_notification', notification);

    res.status(201).json({ success:true, message });
  } catch(e) { res.status(500).json({ success:false, message:e.message }); }
};

exports.getUnread = async (req, res) => {
  try {
    const count = await Message.countDocuments({ receiver:req.user._id, isRead:false });
    res.json({ success:true, count });
  } catch(e) { res.status(500).json({ success:false, message:e.message }); }
};

// ── Notifications ───────────────────────────────────────────────────────────
exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id })
      .populate('sender', 'name avatar')
      .sort('-createdAt')
      .limit(20);
    res.json({ success:true, notifications });
  } catch(e) { res.status(500).json({ success:false, message:e.message }); }
};

exports.markNotificationRead = async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({ success:true, message: 'Notification marked as read' });
  } catch(e) { res.status(500).json({ success:false, message:e.message }); }
};

// ── Timetable ────────────────────────────────────────────────────────────────
exports.getTimetable = async (req, res) => {
  try {
    const f = { faculty:req.user._id };
    if (req.query.year) f.year = req.query.year;
    const tt = await Timetable.findOne(f);
    res.json({ success:true, timetable:tt });
  } catch(e) { res.status(500).json({ success:false, message:e.message }); }
};

exports.upsertTimetable = async (req, res) => {
  try {
    const tt = await Timetable.findOneAndUpdate(
      { faculty:req.user._id, year:req.body.year },
      { ...req.body, faculty:req.user._id },
      { upsert:true, new:true }
    );
    res.json({ success:true, timetable:tt });
  } catch(e) { res.status(500).json({ success:false, message:e.message }); }
};

// ── Results ──────────────────────────────────────────────────────────────────
exports.getResults = async (req, res) => {
  try {
    const f = { faculty:req.user._id };
    if (req.query.studentId) f.student = req.query.studentId;
    if (req.query.courseId)  f.course  = req.query.courseId;
    if (req.query.type)      f.type    = req.query.type;
    const results = await Result.find(f)
      .populate('student','name rollNo email year')
      .populate('course','name code')
      .populate('assignment','title maxMarks')
      .populate('assessment','title')
      .sort('-createdAt');
    res.json({ success:true, results });
  } catch(e) { res.status(500).json({ success:false, message:e.message }); }
};

exports.getMyResults = async (req, res) => {
  try {
    const results = await Result.find({ student:req.user._id })
      .populate('course','name code')
      .populate('assignment','title')
      .populate('assessment','title')
      .sort('-createdAt');
    res.json({ success:true, results });
  } catch(e) { res.status(500).json({ success:false, message:e.message }); }
};

// ── Reports ──────────────────────────────────────────────────────────────────
exports.getReports = async (req, res) => {
  try {
    const f = { faculty:req.user._id };
    if (req.query.year) f.year = req.query.year;
    if (req.query.examType) f.examType = req.query.examType;
    const reports = await Report.find(f).populate('course','name code').populate('entries.student','name rollNo').sort('-createdAt');
    res.json({ success:true, reports });
  } catch(e) { res.status(500).json({ success:false, message:e.message }); }
};

exports.createReport = async (req, res) => {
  try {
    req.body.faculty = req.user._id;
    const r = await Report.create(req.body);
    res.status(201).json({ success:true, report:r });
  } catch(e) { res.status(500).json({ success:false, message:e.message }); }
};

exports.updateReport = async (req, res) => {
  try {
    const r = await Report.findByIdAndUpdate(req.params.id, req.body, { new:true });
    res.json({ success:true, report:r });
  } catch(e) { res.status(500).json({ success:false, message:e.message }); }
};

exports.deleteReport = async (req, res) => {
  try {
    await Report.findByIdAndDelete(req.params.id);
    res.json({ success:true, message:'Deleted' });
  } catch(e) { res.status(500).json({ success:false, message:e.message }); }
};
