const mongoose = require('mongoose');

const optionSchema  = new mongoose.Schema({ text: { type: String, required: true }, isCorrect: { type: Boolean, default: false } });
const questionSchema = new mongoose.Schema({ question: { type: String, required: true }, options: [optionSchema], explanation: String, marks: { type: Number, default: 1 } });
const attemptSchema  = new mongoose.Schema({ student: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, answers: [{ questionId: mongoose.Schema.Types.ObjectId, selectedOption: Number }], score: Number, totalMarks: Number, percentage: Number, timeTaken: Number, submittedAt: { type: Date, default: Date.now }, passed: Boolean });

const assessmentSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: String,
  course:      { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  faculty:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  year:        { type: Number, enum: [1,2,3,4], required: true },
  passKey:     { type: String, required: true },
  questions:   [questionSchema],
  duration:    { type: Number, default: 30 },
  maxAttempts: { type: Number, default: 1 },
  shuffleQ:    { type: Boolean, default: true },
  shuffleOpts: { type: Boolean, default: true },
  passPercent: { type: Number, default: 40 },
  isActive:    { type: Boolean, default: true },
  attempts:    [attemptSchema]
}, { timestamps: true });

module.exports = mongoose.model('Assessment', assessmentSchema);
