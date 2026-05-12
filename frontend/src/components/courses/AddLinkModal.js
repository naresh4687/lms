import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Icon } from '../layout/Icons';
import { courseAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function AddLinkModal({ isOpen, onClose, onSuccess, courseId, lessonId }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    url: '',
    type: 'Reference Link'
  });

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setFormData({ title: '', url: '', type: 'Reference Link' });
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      return toast.error('Title is required');
    }
    
    let submitUrl = formData.url.trim();
    if (!submitUrl) {
      return toast.error('URL is required');
    }
    
    if (!/^https?:\/\//i.test(submitUrl)) {
      submitUrl = 'https://' + submitUrl;
    }

    try {
      setLoading(true);
      const payload = { 
        title: formData.title.trim(), 
        url: submitUrl, 
        type: formData.type 
      };
      
      const { data } = lessonId 
        ? await courseAPI.addLessonLink(courseId, lessonId, payload)
        : await courseAPI.addLink(courseId, payload);
        
      toast.success('Link added successfully');
      onSuccess(data.course);
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add link');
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
            <h3 className="premium-modal-title">Add New Link</h3>
            <button className="premium-modal-close" onClick={onClose} disabled={loading}>
              <Icon name="x" size={18}/>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="premium-modal-body" style={{ padding: '32px' }}>
            <div className="premium-form-section">
              <div className="premium-input-group">
                <label className="premium-label">Link Title <span style={{color:'var(--error)'}}>*</span></label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="premium-input"
                  placeholder="e.g. Official React Documentation"
                  disabled={loading}
                  autoFocus
                />
              </div>

              <div className="premium-input-group">
                <label className="premium-label">URL <span style={{color:'var(--error)'}}>*</span></label>
                <input
                  type="text"
                  name="url"
                  value={formData.url}
                  onChange={handleInputChange}
                  className="premium-input"
                  placeholder="https://..."
                  disabled={loading}
                />
              </div>

              <div className="premium-input-group">
                <label className="premium-label">Link Type</label>
                <div className="custom-select-wrapper">
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="premium-input"
                    disabled={loading}
                    style={{ appearance: 'none', cursor: 'pointer' }}
                  >
                    <option value="Reference Link">Reference Link</option>
                    <option value="Video Link">Video Link</option>
                    <option value="YouTube Link">YouTube Link</option>
                    <option value="Google Drive Link">Google Drive Link</option>
                    <option value="Website">Website</option>
                  </select>
                  <div className="select-arrow"><Icon name="chevron-down" size={14} color="var(--mid)"/></div>
                </div>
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
                <><span className="spinner-small" style={{width: 14, height: 14, marginRight: 6}}/> Adding</>
              ) : (
                'Add Link'
              )}
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
