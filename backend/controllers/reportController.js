const Report = require('../models/Report');
const Course = require('../models/Course');
const xlsx = require('xlsx');

exports.getReports = async (req, res) => {
  try {
    const f = { faculty: req.user._id };
    if (req.query.year) f.year = req.query.year;
    if (req.query.examType) f.examType = req.query.examType;
    const reports = await Report.find(f).populate('courseId', 'name code').sort('-createdAt');
    res.json({ success: true, reports });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.createReport = async (req, res) => {
  try {
    const { title, courseId, examType, academicYear, semester, maxMarks, examDate, description, year } = req.body;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    
    const r = await Report.create({
      title,
      courseId,
      courseName: course.name,
      examType,
      academicYear,
      semester,
      maxMarks,
      examDate,
      description,
      year,
      faculty: req.user._id,
      marks: []
    });
    res.status(201).json({ success: true, report: r });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.updateReport = async (req, res) => {
  try {
    const r = await Report.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, report: r });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.deleteReport = async (req, res) => {
  try {
    await Report.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted' });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.uploadMarks = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

    const marks = [];
    for (const row of data) {
      if (!row.RegNo || !row.StudentName || row.Marks === undefined) {
        return res.status(400).json({ success: false, message: 'Excel missing required columns (RegNo, StudentName, Marks)' });
      }
      const m = Number(row.Marks);
      if (isNaN(m)) return res.status(400).json({ success: false, message: `Marks for ${row.RegNo} must be a number` });
      if (m > report.maxMarks) return res.status(400).json({ success: false, message: `Marks for ${row.RegNo} exceed maximum marks (${report.maxMarks})` });
      
      marks.push({
        regNo: row.RegNo,
        studentName: row.StudentName,
        marks: m,
        remarks: row.Remarks || ''
      });
    }

    report.marks = marks;
    await report.save();
    
    res.json({ success: true, report });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
