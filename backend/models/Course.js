const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema({
  title:      { type: String, required: true },
  type:       { type: String, enum: ['file', 'link'], required: true, default: 'file' },
  url:        { type: String }, // For external links
  fileUrl:    { type: String }, // For uploaded files
  publicId:   String,
  fileType:   { type: String, default: 'other' },
  size:       Number,
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  uploadedAt: { type: Date, default: Date.now },
  downloads:  { type: Number, default: 0 },
  
  // Legacy support
  name:       { type: String }
});

const lessonSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: String,
  order:       { type: Number, default: 0 },
  materials:   [materialSchema]
});

const courseSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  code:        { type: String, required: true, uppercase: true },
  description: String,
  faculty:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  year:        { type: Number, enum: [1,2,3,4], required: true },
  department:  { type: String, default: 'Computer Science' },
  semester:    { type: Number, enum: [1,2] },
  materials:   [materialSchema], // Root level materials (General Materials)
  lessons:     [lessonSchema],   // Lesson-wise folders
  files:       [mongoose.Schema.Types.Mixed], // Legacy support
  color:       { type: String, default: '#E0F2FE' },
  isActive:    { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);
