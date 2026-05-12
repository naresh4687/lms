const r = require('express').Router();
const c = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { uploadSingle } = require('../middleware/uploadMiddleware');

r.post('/register', c.register);
r.post('/login', c.login);
r.get('/me', protect, c.getMe);
r.put('/profile', protect, uploadSingle('profileImage'), c.updateProfile);
r.put('/changepassword', protect, c.changePassword);

module.exports = r;
