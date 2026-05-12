const User = require('../models/User');

const sendToken = (user, code, res) => res.status(code).json({
  success: true,
  token: user.generateToken(),
  user: { 
    _id: user._id, 
    name: user.name, 
    email: user.email, 
    role: user.role, 
    department: user.department, 
    designation: user.designation,
    phone: user.phone,
    facultyId: user.facultyId,
    year: user.year, 
    rollNo: user.rollNo,
    profileImage: user.profileImage,
    avatar: user.avatar
  }
});

exports.register = async (req, res) => {
  try {
    const exists = await User.findOne({ email: req.body.email });
    if (exists) return res.status(400).json({ success: false, message: 'Email already registered' });
    const user = await User.create(req.body);
    sendToken(user, 201, res);
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    sendToken(user, 200, res);
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};

exports.getMe = async (req, res) => res.json({ success: true, user: req.user });

exports.updateProfile = async (req, res) => {
  try {
    const { name, email, department, designation, phone, facultyId } = req.body;
    const updates = {};
    
    console.log('📝 UpdateProfile called');
    console.log('User ID:', req.user._id);
    console.log('Request body:', req.body);
    console.log('Uploaded file:', req.uploadedFile);
    
    if (name) updates.name = name;
    if (email) {
      const emailExists = await User.findOne({ email, _id: { $ne: req.user._id } });
      if (emailExists) return res.status(400).json({ success: false, message: 'Email already in use' });
      updates.email = email;
    }
    if (department) updates.department = department;
    if (designation !== undefined) updates.designation = designation;
    if (phone !== undefined) updates.phone = phone;
    if (facultyId !== undefined) updates.facultyId = facultyId;
    
    // Handle profile image upload
    if (req.uploadedFile) {
      updates.profileImage = req.uploadedFile.url;
      console.log('📸 Profile image updated:', req.uploadedFile.url);
    }
    
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true });
    
    console.log('✅ User updated successfully:', user);
    
    res.json({ 
      success: true, 
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        designation: user.designation,
        phone: user.phone,
        facultyId: user.facultyId,
        profileImage: user.profileImage,
        avatar: user.avatar,
        year: user.year,
        rollNo: user.rollNo
      }
    });
  } catch(e) { 
    console.error('❌ UpdateProfile error:', e.message);
    res.status(500).json({ success: false, message: e.message }); 
  }
};

exports.changePassword = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.matchPassword(req.body.currentPassword)))
      return res.status(401).json({ success: false, message: 'Wrong current password' });
    user.password = req.body.newPassword;
    await user.save();
    sendToken(user, 200, res);
  } catch(e) { res.status(500).json({ success: false, message: e.message }); }
};
