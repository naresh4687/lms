const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  student:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fileUrl:     String,
  publicId:    String,
  textContent: String,
  submittedAt: { type: Date, default: Date.now },
  isLate:      { type: Boolean, default: false },
  marks:       { type: Number, default: null },
  feedback:    String,
  gradedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  gradedAt:    Date,
  status:      { type: String, enum: ['submitted','late','graded'], default: 'submitted' }
});

const assignmentSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: String,
  course:      { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  faculty:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  year:        { type: Number, enum: [1,2,3,4], required: true },
  deadline:    { type: Date, required: true },
  maxMarks:    { type: Number, default: 20 },
  questionFile:{
    title:     String,
    fileUrl:   String,
    fileType:  String,
    size:      Number,
    uploadedAt:Date
  },
  submissions: [submissionSchema],
  isActive:    { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Assignment', assignmentSchema);
