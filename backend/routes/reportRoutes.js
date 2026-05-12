const r = require('express').Router();
const multer = require('multer');
const { getReports, createReport, updateReport, deleteReport, uploadMarks } = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/authMiddleware');

const fac = [protect, authorize('faculty','admin')];
const upload = multer({ storage: multer.memoryStorage() });

r.route('/').get(...fac, getReports).post(...fac, createReport);
r.route('/:id').put(...fac, updateReport).delete(...fac, deleteReport);
r.post('/:id/upload-marks', ...fac, upload.single('marksFile'), uploadMarks);

module.exports = r;
