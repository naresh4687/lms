const r = require('express').Router();
const c = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadSingle } = require('../middleware/uploadMiddleware');
const fac = [protect, authorize('faculty','admin')];
r.route('/').get(protect, c.getCourses).post(...fac, c.createCourse);
r.route('/:id').get(protect, c.getCourse).put(...fac, c.updateCourse).delete(...fac, c.deleteCourse);
r.post('/:id/files', ...fac, uploadSingle('file'), c.uploadFile);
r.delete('/:id/files/:fileId', ...fac, c.deleteFile);
r.post('/:id/links', ...fac, c.addLink);

// Lessons
r.post('/:id/lessons', ...fac, c.createLesson);
r.route('/:id/lessons/:lessonId').put(...fac, c.updateLesson).delete(...fac, c.deleteLesson);
r.post('/:id/lessons/:lessonId/files', ...fac, uploadSingle('file'), c.uploadLessonFile);
r.post('/:id/lessons/:lessonId/links', ...fac, c.addLessonLink);
r.delete('/:id/lessons/:lessonId/materials/:materialId', ...fac, c.deleteLessonMaterial);
r.patch('/:id/materials/:materialId/download', protect, c.trackDownload);
r.patch('/:id/lessons/:lessonId/materials/:materialId/download', protect, c.trackDownload);

module.exports = r;
