import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Icon } from '../layout/Icons';
import { courseAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function CreateLessonModal({ isOpen, onClose, onSuccess, courseId, initialData }) {
  const [form, setForm] = useState({ title: '', description: '', order: 0 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      if (initialData) {
        setForm({
          title: initialData.title || '',
          description: initialData.description || '',
          order: initialData.order || 0
        });
      } else {
        setForm({ title: '', description: '', order: 0 });
      }
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!form.title.trim()) return toast.error('Lesson title is required');
    
    setLoading(true);
    try {
      const { data } = initialData 
        ? await courseAPI.updateLesson(courseId, initialData._id, form)
        : await courseAPI.createLesson(courseId, form);
      
      toast.success(initialData ? 'Lesson updated' : 'Lesson created');
      onSuccess(data.course);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save lesson');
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
          className="premium-modal"
          style={{ maxWidth: '640px' }}
          initial={{ scale: 0.96, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 20 }}
          transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}
        >
          <div className="premium-modal-header-sticky">
            <h3 className="premium-modal-title">{initialData ? 'Edit Lesson' : 'Create New Lesson'}</h3>
            <button className="premium-modal-close" onClick={onClose} disabled={loading}>
              <Icon name="x" size={18}/>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="premium-modal-body" style={{ padding: '32px' }}>
            <div className="premium-form-section">
              <div className="premium-input-group">
                <label className="premium-label">Lesson Title <span style={{color:'var(--error)'}}>*</span></label>
                <input 
                  type="text" 
                  className="premium-input" 
                  placeholder="e.g. Lesson 1: Introduction"
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  disabled={loading}
                  autoFocus
                />
              </div>
              
              <div className="premium-input-group">
                <label className="premium-label">Description</label>
                <textarea 
                  className="premium-input" 
                  style={{ minHeight: '100px', resize: 'vertical', padding: '12px 16px' }}
                  placeholder="Briefly describe what this lesson covers..."
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  disabled={loading}
                />
              </div>

              <div className="premium-input-group">
                <label className="premium-label">Order Number</label>
                <input 
                  type="number" 
                  className="premium-input" 
                  value={form.order}
                  onChange={e => setForm({ ...form, order: parseInt(e.target.value) || 0 })}
                  disabled={loading}
                />
                <p style={{ fontSize: '11px', color: 'var(--light)', marginTop: '6px' }}>
                  Lower numbers appear first in the folder list.
                </p>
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
              style={{ minWidth: '160px' }}
            >
              {loading ? (
                <><span className="spinner-small" style={{width: 14, height: 14, marginRight: 6}}/> Saving</>
              ) : (
                initialData ? 'Update Lesson' : 'Create Lesson'
              )}
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
