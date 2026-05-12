const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  email:        { type: String, required: true, unique: true, lowercase: true },
  password:     { type: String, required: true, minlength: 6, select: false },
  role:         { type: String, enum: ['faculty','student','admin'], default: 'student' },
  department:   { type: String, default: 'Computer Science' },
  designation:  { type: String, default: '' },
  phone:        { type: String, default: '' },
  facultyId:    { type: String, default: '' },
  rollNo:       String,
  year:         { type: Number, enum: [1,2,3,4] },
  section:      String,
  avatar:       { type: String, default: '' },
  profileImage: { type: String, default: '' },
  isActive:     { type: Boolean, default: true }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});
userSchema.methods.matchPassword = function(pwd) { return bcrypt.compare(pwd, this.password); };
userSchema.methods.generateToken = function() {
  return jwt.sign({ id: this._id, role: this.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });
};

module.exports = mongoose.model('User', userSchema);
