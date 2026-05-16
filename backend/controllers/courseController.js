const Course = require('../models/Course');
const { Notification } = require('../models/index');
const cloudinary = require('../config/cloudinary');

const mapLegacyFiles = (doc) => {
  const course = doc.toObject ? doc.toObject() : doc;
  if (course.files && course.files.length > 0 && (!course.materials || course.materials.length === 0)) {
    course.materials = course.files.map(f => ({
      _id: f._id,
      title: f.name || f.title,
      type: f.fileType === 'link' ? 'link' : 'file',
      url: f.fileType === 'link' ? f.url : undefined,
      fileUrl: f.fileType !== 'link' ? f.url : undefined,
      publicId: f.publicId,
      fileType: f.fileType,
      size: f.size,
      uploadedBy: f.uploadedBy,
      uploadedAt: f.uploadedAt
    }));
  }
  return course;
};

exports.getCourses = async (req, res) => {
  try {
    const f = { faculty: req.user._id };
    if (req.query.year) f.year = req.query.year;
    const courses = await Course.find(f).sort('-createdAt');
    const mappedCourses = courses.map(mapLegacyFiles);
    res.json({ success: true, courses: mappedCourses });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.createCourse = async (req, res) => {
  try {
    const { name, code, year, semester } = req.body;
    if (!name || !code || !year || !semester) {
      return res.status(400).json({ success: false, message: 'Name, Code, Year, and Semester are required' });
    }
    req.body.faculty = req.user._id;
    const course = await Course.create(req.body);
    res.status(201).json({ success: true, course: mapLegacyFiles(course) });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate('faculty','name email');
    if (!course) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, course: mapLegacyFiles(course) });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.updateCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, course: mapLegacyFiles(course) });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.deleteCourse = async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Course deleted' });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.uploadFile = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: 'Not found' });
    if (!req.uploadedFile) return res.status(400).json({ success: false, message: 'No file' });
    const { name, url, publicId, mimetype, size } = req.uploadedFile;
    let fileType = 'other';
    if (mimetype?.includes('pdf')) fileType = 'pdf';
    else if (mimetype?.includes('powerpoint') || mimetype?.includes('presentation') || name?.toLowerCase().endsWith('.pptx') || name?.toLowerCase().endsWith('.ppt')) fileType = 'ppt';
    else if (mimetype?.includes('word') || mimetype?.includes('officedocument.word') || name?.toLowerCase().endsWith('.docx') || name?.toLowerCase().endsWith('.doc')) fileType = 'doc';
    else if (mimetype?.includes('video')) fileType = 'video';
    
    const newMaterial = { 
      title: name, 
      type: 'file',
      fileUrl: url, 
      publicId, 
      fileType, 
      size, 
      uploadedBy: req.user._id 
    };
    
    course.materials.push(newMaterial);
    await course.save();

    // Notify all students of the year
    const io = req.app.get('io');
    const notification = await Notification.create({
      recipient: null,
      sender: req.user._id,
      title: 'New Material',
      message: `New material "${name}" added to ${course.name}.`,
      type: 'course',
      link: `/courses/${course._id}`
    });
    io.to(`year_${course.year}`).emit('new_notification', notification);

    res.status(201).json({ success: true, course: mapLegacyFiles(course) });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.deleteFile = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    // Check in materials
    let material = course.materials.id(req.params.fileId);
    let isLegacy = false;
    
    // Fallback to check legacy files if not found in materials
    if (!material && course.files) {
      material = course.files.id(req.params.fileId);
      isLegacy = true;
    }
    
    if (material?.publicId) await cloudinary.uploader.destroy(material.publicId);
    if (material) {
      material.deleteOne();
      await course.save();
    }
    res.json({ success: true, message: 'Material deleted', course: mapLegacyFiles(course) });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.addLink = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    const { title, url, type } = req.body;
    
    const newMaterial = { 
      title, 
      url, 
      type: 'link', 
      fileType: type || 'Reference Link', // 'YouTube Link', 'Website', etc.
      uploadedBy: req.user._id 
    };
    
    course.materials.push(newMaterial);
    await course.save();
    res.status(201).json({ success: true, course: mapLegacyFiles(course), material: newMaterial });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

// Lesson Controllers
exports.createLesson = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    
    const { title, description, order } = req.body;
    course.lessons.push({ title, description, order: order || course.lessons.length });
    await course.save();
    
    res.status(201).json({ success: true, course: mapLegacyFiles(course) });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.updateLesson = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    const lesson = course.lessons.id(req.params.lessonId);
    if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found' });
    
    const { title, description, order } = req.body;
    if (title) lesson.title = title;
    if (description !== undefined) lesson.description = description;
    if (order !== undefined) lesson.order = order;
    
    await course.save();
    res.json({ success: true, course: mapLegacyFiles(course) });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.deleteLesson = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    const lesson = course.lessons.id(req.params.lessonId);
    if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found' });
    
    // Cleanup files from cloudinary if any
    for (const mat of lesson.materials) {
      if (mat.type === 'file' && mat.publicId) {
        await cloudinary.uploader.destroy(mat.publicId);
      }
    }
    
    lesson.deleteOne();
    await course.save();
    res.json({ success: true, course: mapLegacyFiles(course) });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.uploadLessonFile = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    const lesson = course.lessons.id(req.params.lessonId);
    if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found' });
    if (!req.uploadedFile) return res.status(400).json({ success: false, message: 'No file' });
    
    const { name, url, publicId, mimetype, size } = req.uploadedFile;
    let fileType = 'other';
    if (mimetype?.includes('pdf')) fileType = 'pdf';
    else if (mimetype?.includes('powerpoint') || mimetype?.includes('presentation')) fileType = 'ppt';
    else if (mimetype?.includes('word')) fileType = 'doc';
    else if (mimetype?.includes('video')) fileType = 'video';
    
    lesson.materials.push({
      title: name,
      type: 'file',
      fileUrl: url,
      publicId,
      fileType,
      size,
      uploadedBy: req.user._id
    });
    
    await course.save();

    // Notify all students of the year
    const io = req.app.get('io');
    const notification = await Notification.create({
      recipient: null,
      sender: req.user._id,
      title: 'New Lesson Material',
      message: `New file "${name}" added to lesson "${lesson.title}" in ${course.name}.`,
      type: 'course',
      link: `/courses/${course._id}`
    });
    io.to(`year_${course.year}`).emit('new_notification', notification);

    res.status(201).json({ success: true, course: mapLegacyFiles(course) });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.addLessonLink = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    const lesson = course.lessons.id(req.params.lessonId);
    if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found' });
    
    const { title, url, type } = req.body;
    lesson.materials.push({
      title,
      url,
      type: 'link',
      fileType: type || 'Reference Link',
      uploadedBy: req.user._id
    });
    
    await course.save();
    res.status(201).json({ success: true, course: mapLegacyFiles(course) });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.deleteLessonMaterial = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    const lesson = course.lessons.id(req.params.lessonId);
    if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found' });
    
    const material = lesson.materials.id(req.params.materialId);
    if (material?.publicId) await cloudinary.uploader.destroy(material.publicId);
    if (material) material.deleteOne();
    
    await course.save();
    res.json({ success: true, course: mapLegacyFiles(course) });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.trackDownload = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    
    const { materialId, lessonId } = req.params;
    let material;
    
    if (lessonId && lessonId !== 'null') {
      const lesson = course.lessons.id(lessonId);
      if (lesson) material = lesson.materials.id(materialId);
    } else {
      material = course.materials.id(materialId);
    }
    
    if (!material) return res.status(404).json({ success: false, message: 'Material not found' });
    
    material.downloads = (material.downloads || 0) + 1;
    await course.save();
    
    res.json({ success: true, downloads: material.downloads });
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};
