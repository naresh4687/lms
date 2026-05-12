import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Icon } from '../layout/Icons';
import { courseAPI } from '../../services/api';
import toast from 'react-hot-toast';

const COLORS = ['#E0F2FE', '#EDE9FE', '#DCFCE7', '#FFF7ED', '#F0FDF4', '#FDF4FF', '#DBEAFE', '#FEF3C7'];

export default function CreateCourseModal({ isOpen, onClose, onSuccess, initialData = null, yearNum, currentCourseCount = 0 }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    semester: '1',
    description: ''
  });

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      if (initialData) {
        setFormData({
          name: initialData.name || '',
          code: initialData.code || '',
          semester: String(initialData.semester || '1'),
          description: initialData.description || ''
        });
      } else {
        setFormData({ name: '', code: '', semester: '1', description: '' });
      }
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      
      if (!formData.name.trim() || !formData.code.trim()) {
        toast.error('Course Name and Code are required');
        setLoading(false);
        return;
      }

      let result;
      if (initialData) {
        // Update existing course
        const { data } = await courseAPI.update(initialData._id, formData);
        result = data.course;
        toast.success('Course updated successfully');
      } else {
        // Create new course
        const payload = { 
          ...formData, 
          year: yearNum, 
          color: COLORS[currentCourseCount % COLORS.length] 
        };
        const { data } = await courseAPI.create(payload);
        result = data.course;
        toast.success('Course created successfully');
      }
      
      onSuccess(result, !!initialData);
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const modalContent = (
    <AnimatePresence>
      <motion.div 
        className="premium-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => e.target === e.currentTarget && !loading && onClose()}
      >
        <motion.div 
          className="premium-modal course-modal-override"
          initial={{ scale: 0.96, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 20 }}
          transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}
        >
          <div className="premium-modal-header-sticky">
            <h3 className="premium-modal-title">
              {initialData ? 'Edit Course' : 'Create New Course'}
            </h3>
            <button className="premium-modal-close" onClick={onClose} disabled={loading}>
              <Icon name="x" size={18}/>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="premium-modal-body" style={{ padding: '32px' }}>
            <div className="premium-form-section">
              <div className="premium-input-group">
                <label className="premium-label">Course Name <span style={{color:'var(--error)'}}>*</span></label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="premium-input"
                  placeholder="e.g. Data Structures and Algorithms"
                  disabled={loading}
                  autoFocus
                />
              </div>

              <div className="premium-form-grid">
                <div className="premium-input-group">
                  <label className="premium-label">Course Code <span style={{color:'var(--error)'}}>*</span></label>
                  <input
                    type="text"
                    name="code"
                    value={formData.code}
                    onChange={handleInputChange}
                    className="premium-input"
                    placeholder="e.g. CS601"
                    disabled={loading}
                    style={{ textTransform: 'uppercase' }}
                  />
                </div>

                <div className="premium-input-group">
                  <label className="premium-label">Semester <span style={{color:'var(--error)'}}>*</span></label>
                  <div className="custom-select-wrapper">
                    <select
                      name="semester"
                      value={formData.semester}
                      onChange={handleInputChange}
                      className="premium-input"
                      disabled={loading}
                      style={{ appearance: 'none', cursor: 'pointer' }}
                    >
                      <option value="1">Semester 1 (Odd)</option>
                      <option value="2">Semester 2 (Even)</option>
                    </select>
                    <div className="select-arrow"><Icon name="chevron-down" size={14} color="var(--mid)"/></div>
                  </div>
                </div>
              </div>

              <div className="premium-input-group">
                <label className="premium-label">Description (Optional)</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="premium-input"
                  placeholder="Brief overview of the course syllabus and goals..."
                  rows={4}
                  disabled={loading}
                  style={{ resize: 'vertical', minHeight: '100px' }}
                />
              </div>
            </div>
          </form>

          <div className="premium-modal-footer">
            <motion.button 
              type="button"
              whileHover={{ scale: 1.02 }} 
              whileTap={{ scale: 0.98 }} 
              className="premium-btn premium-btn-secondary" 
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </motion.button>
            <motion.button 
              type="submit"
              whileHover={{ scale: 1.02 }} 
              whileTap={{ scale: 0.98 }} 
              className="premium-btn premium-btn-primary" 
              onClick={handleSubmit}
              disabled={loading}
              style={{ minWidth: '140px' }}
            >
              {loading ? (
                <><span className="spinner-small" style={{width: 14, height: 14, marginRight: 6}}/> Processing</>
              ) : (
                initialData ? 'Save Changes' : 'Create Course'
              )}
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
