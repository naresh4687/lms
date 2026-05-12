const r = require('express').Router();
const { getContacts, getMessages, sendMessage, getUnread } = require('../controllers/miscControllers');
const { protect } = require('../middleware/authMiddleware');
r.get('/contacts', protect, getContacts);
r.get('/unread', protect, getUnread);
r.get('/:userId', protect, getMessages);
r.post('/:userId', protect, sendMessage);
module.exports = r;
