import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icons';
import { Avatar } from './UI';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

export default function ProfileModal({ onClose }) {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    department: user?.department || 'Computer Science',
    designation: user?.designation || '',
    phone: user?.phone || '',
    facultyId: user?.facultyId || '',
  });

  // Lock body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      
      if (!formData.name.trim()) {
        toast.error('Name is required');
        setLoading(false);
        return;
      }

      if (!formData.email.trim()) {
        toast.error('Email is required');
        setLoading(false);
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        toast.error('Please enter a valid email');
        setLoading(false);
        return;
      }

      let dataToSend = { ...formData };

      if (imageFile) {
        const uploadData = new FormData();
        uploadData.append('name', formData.name);
        uploadData.append('email', formData.email);
        uploadData.append('department', formData.department);
        uploadData.append('designation', formData.designation);
        uploadData.append('phone', formData.phone);
        uploadData.append('facultyId', formData.facultyId);
        uploadData.append('profileImage', imageFile);
        dataToSend = uploadData;
      }

      await updateProfile(dataToSend);
      
      setIsEditing(false);
      setImageFile(null);
      setImagePreview(null);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setImageFile(null);
    setImagePreview(null);
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      department: user?.department || 'Computer Science',
      designation: user?.designation || '',
      phone: user?.phone || '',
      facultyId: user?.facultyId || '',
    });
  };

  return createPortal(
    <motion.div 
      className="premium-overlay" 
      onClick={e => e.target === e.currentTarget && onClose()}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div 
        className="premium-modal"
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", bounce: 0.35, duration: 0.5 }}
      >
        <div className="premium-modal-header-sticky">
          <h3 className="premium-modal-title">Profile Settings</h3>
          <button className="premium-modal-close" onClick={onClose}>
            <Icon name="x" size={18}/>
          </button>
        </div>

        <div className="premium-modal-body">
          {/* Profile Header Card */}
          <div className="premium-profile-card">
            <div className="premium-avatar-wrapper">
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="profile-preview-image"/>
              ) : user?.profileImage ? (
                <img src={user.profileImage} alt={user.name} className="profile-preview-image"/>
              ) : (
                <Avatar name={user?.name} size={88}/>
              )}
              {isEditing && (
                <motion.label whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="premium-avatar-upload">
                  <Icon name="camera" size={16}/>
                  <input type="file" accept="image/*" onChange={handleImageChange} hidden/>
                </motion.label>
              )}
            </div>
            <div className="premium-profile-meta">
              <h4 className="premium-profile-name">{user?.name}</h4>
              <p className="premium-profile-email">{user?.email}</p>
              <span className="premium-role-badge">
                {user?.role === 'faculty' ? 'Faculty' : user?.role === 'student' ? 'Student' : 'Admin'}
              </span>
            </div>
          </div>

          {/* Form / Details Toggle */}
          {isEditing ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="premium-form-section">
              <div className="premium-input-group">
                <label className="premium-label">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="premium-input"
                  placeholder="Enter full name"
                  disabled={loading}
                />
              </div>

              <div className="premium-input-group">
                <label className="premium-label">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="premium-input"
                  placeholder="Enter email"
                  disabled={loading}
                />
              </div>

              <div className="premium-form-grid">
                <div className="premium-input-group">
                  <label className="premium-label">Department</label>
                  <input
                    type="text"
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    className="premium-input"
                    placeholder="Department"
                    disabled={loading}
                  />
                </div>

                <div className="premium-input-group">
                  <label className="premium-label">Designation</label>
                  <input
                    type="text"
                    name="designation"
                    value={formData.designation}
                    onChange={handleInputChange}
                    className="premium-input"
                    placeholder="e.g., Associate Professor"
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="premium-form-grid">
                <div className="premium-input-group">
                  <label className="premium-label">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="premium-input"
                    placeholder="e.g., +91 XXXXXXXXXX"
                    disabled={loading}
                  />
                </div>

                <div className="premium-input-group">
                  <label className="premium-label">Faculty ID</label>
                  <input
                    type="text"
                    name="facultyId"
                    value={formData.facultyId}
                    onChange={handleInputChange}
                    className="premium-input"
                    placeholder="e.g., FAC001"
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="premium-actions">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSave}
                  disabled={loading}
                  className="premium-btn premium-btn-primary"
                  style={{ flex: 1 }}
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCancel}
                  disabled={loading}
                  className="premium-btn premium-btn-secondary"
                  style={{ flex: 1 }}
                >
                  Cancel
                </motion.button>
              </div>
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="premium-details-grid">
              <div className="premium-detail-card">
                <p className="premium-detail-label">Name</p>
                <p className="premium-detail-value">{user?.name}</p>
              </div>
              <div className="premium-detail-card">
                <p className="premium-detail-label">Email</p>
                <p className="premium-detail-value">{user?.email}</p>
              </div>
              <div className="premium-detail-card">
                <p className="premium-detail-label">Department</p>
                <p className="premium-detail-value">{user?.department || 'N/A'}</p>
              </div>
              <div className="premium-detail-card">
                <p className="premium-detail-label">Designation</p>
                <p className="premium-detail-value">{user?.designation || 'N/A'}</p>
              </div>
              <div className="premium-detail-card">
                <p className="premium-detail-label">Phone</p>
                <p className="premium-detail-value">{user?.phone || 'N/A'}</p>
              </div>
              <div className="premium-detail-card">
                <p className="premium-detail-label">Faculty ID</p>
                <p className="premium-detail-value">{user?.facultyId || 'N/A'}</p>
              </div>
            </motion.div>
          )}

          {/* Action List Section */}
          <h4 className="premium-section-title">Account Settings</h4>
          <div className="premium-action-list">
            {!isEditing && (
              <motion.div 
                whileHover={{ scale: 1.01 }} 
                whileTap={{ scale: 0.99 }} 
                className="premium-action-card" 
                onClick={() => setIsEditing(true)}
              >
                <div className="premium-action-info">
                  <h4>Edit Profile</h4>
                  <p>Update your personal information</p>
                </div>
                <Icon name="edit" size={18} color="var(--sky)"/>
              </motion.div>
            )}
            
            <motion.div 
              whileHover={{ scale: 1.01 }} 
              whileTap={{ scale: 0.99 }} 
              className="premium-action-card"
            >
              <div className="premium-action-info">
                <h4>Change Password</h4>
                <p>Update your security credentials</p>
              </div>
              <Icon name="key" size={18} color="var(--mid)"/>
            </motion.div>

            <motion.div 
              whileHover={{ scale: 1.01 }} 
              whileTap={{ scale: 0.99 }} 
              className="premium-action-card danger"
            >
              <div className="premium-action-info">
                <h4>Logout from All Devices</h4>
                <p>End all active sessions</p>
              </div>
              <Icon name="logout" size={18} color="var(--error)"/>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body
  );
}
