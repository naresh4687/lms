const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema({
  year: { type: Number, required: true },
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  schedule: [
    {
      time: { type: String, required: true },
      Monday: { type: String, default: '-' },
      Tuesday: { type: String, default: '-' },
      Wednesday: { type: String, default: '-' },
      Thursday: { type: String, default: '-' },
      Friday: { type: String, default: '-' }
    }
  ]
}, { timestamps: true });

// Ensure one timetable per year per faculty
timetableSchema.index({ year: 1, faculty: 1 }, { unique: true });

module.exports = mongoose.models.Timetable || mongoose.model('Timetable', timetableSchema);
