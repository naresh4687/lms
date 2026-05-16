const Assessment = require('../models/Assessment');
const { Result, Notification } = require('../models/index');
const xlsx = require('xlsx');
const fs = require('fs');

exports.getAssessments = async (req, res) => {
  try {
    const f = { faculty: req.user._id };
    if (req.query.year) f.year = req.query.year;
    const assessments = await Assessment.find(f).populate('course','name code').sort('-createdAt');
    res.json({ success: true, assessments });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.createAssessment = async (req, res) => {
  try {
    req.body.faculty = req.user._id;
    const a = await Assessment.create(req.body);

    // Notify all students of the year
    const io = req.app.get('io');
    const notification = await Notification.create({
      recipient: null,
      sender: req.user._id,
      title: 'New Assessment',
      message: `A new assessment "${a.title}" has been announced.`,
      type: 'assessment',
      link: '/assessment'
    });
    io.to(`year_${a.year}`).emit('new_notification', notification);

    res.status(201).json({ success: true, assessment: a });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.getAssessment = async (req, res) => {
  try {
    const a = await Assessment.findById(req.params.id).populate('course','name code');
    if (!a) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, assessment: a });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.updateAssessment = async (req, res) => {
  try {
    const a = await Assessment.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, assessment: a });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.deleteAssessment = async (req, res) => {
  try {
    await Assessment.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted' });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.verifyPassKey = async (req, res) => {
  try {
    const a = await Assessment.findById(req.params.id);
    if (!a) return res.status(404).json({ success: false, message: 'Not found' });
    if (a.passKey !== req.body.passKey) return res.status(401).json({ success: false, message: 'Invalid pass key' });
    const myAttempts = a.attempts.filter(x => x.student?.toString() === req.user._id.toString());
    if (myAttempts.length >= a.maxAttempts) return res.status(403).json({ success: false, message: 'Max attempts reached' });
    let questions = a.questions.map(q => ({ _id: q._id, question: q.question, marks: q.marks, options: q.options.map(o => ({ _id: o._id, text: o.text })) }));
    if (a.shuffleQ) questions = questions.sort(() => Math.random() - 0.5);
    res.json({ success: true, assessment: { _id: a._id, title: a.title, duration: a.duration, questions } });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.submitAssessment = async (req, res) => {
  try {
    const { answers, timeTaken } = req.body;
    const a = await Assessment.findById(req.params.id);
    if (!a) return res.status(404).json({ success: false, message: 'Not found' });
    let score = 0, totalMarks = 0;
    const graded = [];
    a.questions.forEach(q => {
      totalMarks += q.marks;
      const ans = answers.find(x => x.questionId === q._id.toString());
      const correctIdx = q.options.findIndex(o => o.isCorrect);
      const isCorrect = ans && ans.selectedOption === correctIdx;
      if (isCorrect) score += q.marks;
      graded.push({ questionId: q._id, selectedOption: ans?.selectedOption ?? -1, isCorrect, correctOption: correctIdx, explanation: q.explanation });
    });
    const percentage = Math.round((score / totalMarks) * 100);
    const passed = percentage >= a.passPercent;
    a.attempts.push({ student: req.user._id, answers: answers.map(x => ({ questionId: x.questionId, selectedOption: x.selectedOption })), score, totalMarks, percentage, timeTaken, passed });
    await a.save();
    await Result.create({ student: req.user._id, faculty: a.faculty, assessment: a._id, type: 'mcq', marks: score, maxMarks: totalMarks, percentage, grade: percentage>=90?'O':percentage>=80?'A+':percentage>=70?'A':percentage>=60?'B+':'B' });
    res.json({ success: true, result: { score, totalMarks, percentage, passed, graded } });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.getAttempts = async (req, res) => {
  try {
    const a = await Assessment.findById(req.params.id).populate('attempts.student','name rollNo email');
    res.json({ success: true, attempts: a.attempts });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.bulkPreview = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    let buffer;
    if (req.file.buffer) {
      buffer = req.file.buffer;
    } else if (req.file.path) {
      buffer = fs.readFileSync(req.file.path);
      fs.unlinkSync(req.file.path); // clean up local file
    } else {
      return res.status(500).json({ success: false, message: 'File processing error' });
    }

    const workbook = xlsx.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const rows = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

    const validQuestions = [];
    const errors = [];

    rows.forEach((row, index) => {
      const rowNum = index + 2; // Assuming header is row 1
      const q = row.Question;
      const optA = row.OptionA;
      const optB = row.OptionB;
      const optC = row.OptionC;
      const optD = row.OptionD;
      const correct = String(row.CorrectAnswer || '').toUpperCase().trim();
      const marks = Number(row.Marks) || 1;

      if (!q || !optA || !optB || !optC || !optD || !correct) {
        errors.push(`Row ${rowNum}: Missing required fields.`);
        return;
      }

      if (!['A', 'B', 'C', 'D'].includes(correct)) {
        errors.push(`Row ${rowNum}: CorrectAnswer must be A, B, C, or D.`);
        return;
      }

      const optionsText = [optA, optB, optC, optD];
      const correctIndex = correct.charCodeAt(0) - 65; // 'A'->0, 'B'->1, etc.

      const options = optionsText.map((text, i) => ({
        text: String(text),
        isCorrect: i === correctIndex
      }));

      validQuestions.push({
        question: String(q),
        options,
        marks
      });
    });

    res.json({ success: true, validQuestions, errors, totalRows: rows.length });
  } catch(e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
