const mongoose = require('mongoose');

// ── Timetable ──────────────────────────────────────────────────────────────────
const slotSchema = new mongoose.Schema({ startTime: String, endTime: String, subject: String, courseCode: String, isBreak: { type: Boolean, default: false }, breakLabel: String, room: String });
const timetableSchema = new mongoose.Schema({
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  year: { type: Number, enum: [1,2,3,4], required: true },
  department: String, semester: { type: Number, enum: [1,2] },
  days: { monday:[slotSchema], tuesday:[slotSchema], wednesday:[slotSchema], thursday:[slotSchema], friday:[slotSchema], saturday:[slotSchema] }
}, { timestamps: true });

// ── Message ────────────────────────────────────────────────────────────────────
const messageSchema = new mongoose.Schema({
  sender:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  roomId:   { type: String, required: true },
  content:  { type: String, required: true },
  isRead:   { type: Boolean, default: false },
  readAt:   Date
}, { timestamps: true });

// ── Result ─────────────────────────────────────────────────────────────────────
const resultSchema = new mongoose.Schema({
  student:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  faculty:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  year:       Number,
  course:     { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  assignment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment' },
  assessment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assessment' },
  type:       { type: String, enum: ['assignment','mcq','cat1','cat2','semester'] },
  marks:      Number, maxMarks: Number, percentage: Number, grade: String, feedback: String
}, { timestamps: true });

// ── Notification ───────────────────────────────────────────────────────────────
const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sender:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  title:     { type: String, required: true },
  message:   { type: String, required: true },
  type:      { type: String, enum: ['assignment', 'assessment', 'course', 'result', 'announcement', 'message'], required: true },
  link:      String,
  isRead:    { type: Boolean, default: false }
}, { timestamps: true });


module.exports = {
  Timetable:    mongoose.model('Timetable', timetableSchema),
  Message:      mongoose.model('Message', messageSchema),
  Result:       mongoose.model('Result', resultSchema),
  Notification: mongoose.model('Notification', notificationSchema)
};
