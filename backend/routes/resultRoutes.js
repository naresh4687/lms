const r = require('express').Router();
const { getResults, getMyResults } = require('../controllers/miscControllers');
const { protect, authorize } = require('../middleware/authMiddleware');
r.get('/', protect, authorize('faculty','admin'), getResults);
r.get('/my', protect, authorize('student'), getMyResults);
module.exports = r;
