const mongoose = require('mongoose');

const calendarEventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    required: true,
    enum: ['Assignment', 'Assessment', 'Exam', 'Project', 'Event']
  },
  date: {
    type: String, // Stored as YYYY-MM-DD
    required: true
  },
  time: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    default: null
  },
  year: {
    type: Number,
    required: true
  },
  faculty: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true });

// Optional: Index by year and date for faster queries
calendarEventSchema.index({ year: 1, date: 1, faculty: 1 });

module.exports = mongoose.models.CalendarEvent || mongoose.model('CalendarEvent', calendarEventSchema);
