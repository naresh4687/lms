const Assignment = require('../models/Assignment');
const { Result, Notification } = require('../models/index');

exports.getAssignments = async (req, res) => {
  try {
    const f = { faculty: req.user._id };
    if (req.query.year) f.year = req.query.year;
    const assignments = await Assignment.find(f).populate('course','name code').sort('-createdAt');
    res.json({ success: true, assignments });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.createAssignment = async (req, res) => {
  try {
    req.body.faculty = req.user._id;
    if (req.uploadedFile) {
      req.body.questionFile = {
        title: req.uploadedFile.name,
        fileUrl: req.uploadedFile.url,
        fileType: req.uploadedFile.mimetype,
        size: req.uploadedFile.size,
        uploadedAt: new Date()
      };
    }
    const a = await Assignment.create(req.body);

    // Notify all students of the year
    const io = req.app.get('io');
    const notification = await Notification.create({
      recipient: null, // Broadcast to room instead
      sender: req.user._id,
      title: 'New Assignment',
      message: `A new assignment "${a.title}" has been posted.`,
      type: 'assignment',
      link: '/assignments'
    });
    io.to(`year_${a.year}`).emit('new_notification', notification);

    res.status(201).json({ success: true, assignment: a });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.getAssignment = async (req, res) => {
  try {
    const a = await Assignment.findById(req.params.id)
      .populate('course','name code')
      .populate('submissions.student','name rollNo email');
    if (!a) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, assignment: a });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.updateAssignment = async (req, res) => {
  try {
    const a = await Assignment.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, assignment: a });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.deleteAssignment = async (req, res) => {
  try {
    await Assignment.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted' });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.gradeSubmission = async (req, res) => {
  try {
    const { marks, feedback } = req.body;
    const a = await Assignment.findById(req.params.id);
    const sub = a.submissions.find(s => s.student.toString() === req.params.studentId);
    if (!sub) return res.status(404).json({ success: false, message: 'Submission not found' });
    sub.marks = marks; sub.feedback = feedback; sub.gradedBy = req.user._id; sub.gradedAt = new Date(); sub.status = 'graded';
    await a.save();
    await Result.findOneAndUpdate(
      { student: req.params.studentId, assignment: req.params.id },
      { student: req.params.studentId, faculty: req.user._id, course: a.course, assignment: a._id, type: 'assignment', marks, maxMarks: a.maxMarks, percentage: Math.round((marks/a.maxMarks)*100), feedback },
      { upsert: true, new: true }
    );

    // Notify student
    const io = req.app.get('io');
    const notification = await Notification.create({
      recipient: req.params.studentId,
      sender: req.user._id,
      title: 'Assignment Graded',
      message: `Your submission for "${a.title}" has been graded.`,
      type: 'result',
      link: '/results'
    });
    io.to(`user_${req.params.studentId}`).emit('new_notification', notification);

    res.json({ success: true, submission: sub });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.submitAssignment = async (req, res) => {
  try {
    const a = await Assignment.findById(req.params.id);
    if (!a) return res.status(404).json({ success: false, message: 'Not found' });
    const exists = a.submissions.find(s => s.student.toString() === req.user._id.toString());
    if (exists) return res.status(400).json({ success: false, message: 'Already submitted' });
    const isLate = new Date() > new Date(a.deadline);
    a.submissions.push({ student: req.user._id, fileUrl: req.uploadedFile?.url, publicId: req.uploadedFile?.publicId, textContent: req.body.textContent, isLate, status: isLate ? 'late' : 'submitted' });
    await a.save();
    res.status(201).json({ success: true });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.getStudentAssignments = async (req, res) => {
  try {
    const a = await Assignment.find({ year: req.user.year, isActive: true }).populate('course','name code').select('-submissions');
    res.json({ success: true, assignments: a });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};
