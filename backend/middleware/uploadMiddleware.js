const multer = require('multer');
const cloudinary = require('../config/cloudinary');
const path = require('path');
const fs = require('fs');

// Check if Cloudinary is properly configured
const isCloudinaryConfigured = process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name';

// Configure Local Storage Fallback
const localUploadsDir = path.join(__dirname, '../uploads');
if (!isCloudinaryConfigured && !fs.existsSync(localUploadsDir)) {
  fs.mkdirSync(localUploadsDir, { recursive: true });
}

const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, localUploadsDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

const storage = isCloudinaryConfigured ? multer.memoryStorage() : diskStorage;
const upload = multer({ storage, limits: { fileSize: 100 * 1024 * 1024 } });

const uploadToCloud = (buffer, mimetype, folder = 'lms') => new Promise((resolve, reject) => {
  const resourceType = mimetype.startsWith('video') ? 'video' : mimetype.startsWith('image') ? 'image' : 'raw';
  const stream = cloudinary.uploader.upload_stream({ folder, resource_type: resourceType }, (err, result) => err ? reject(err) : resolve(result));
  stream.end(buffer);
});

const uploadSingle = field => async (req, res, next) => {
  upload.single(field)(req, res, async err => {
    if (err) return next(err);
    if (!req.file) return next();
    
    console.log("REQ FILE:", req.file);
    console.log("COURSE ID:", req.params.id);

    try {
      if (isCloudinaryConfigured) {
        const r = await uploadToCloud(req.file.buffer, req.file.mimetype);
        req.uploadedFile = { url: r.secure_url, publicId: r.public_id, name: req.file.originalname, size: req.file.size, mimetype: req.file.mimetype };
      } else {
        // Local Fallback
        const localUrl = `/uploads/${req.file.filename}`;
        req.uploadedFile = { url: localUrl, publicId: null, name: req.file.originalname, size: req.file.size, mimetype: req.file.mimetype };
      }
      next();
    } catch(e) { next(e); }
  });
};

module.exports = { upload, uploadToCloud, uploadSingle };
