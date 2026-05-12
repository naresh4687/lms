const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  title: { type: String, required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  courseName: { type: String, required: true },
  examType: { type: String, enum: ['CAT 1', 'CAT 2', 'Model Exam', 'Semester'], required: true },
  academicYear: { type: String, required: true },
  semester: { type: Number, required: true },
  maxMarks: { type: Number, required: true },
  examDate: { type: Date, required: true },
  description: { type: String },
  year: { type: Number },
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  marks: [{
    regNo: { type: String, required: true },
    studentName: { type: String, required: true },
    marks: { type: Number, required: true },
    remarks: { type: String }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);
