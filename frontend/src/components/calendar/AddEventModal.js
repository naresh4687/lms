import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Icon } from '../layout/Icons';
import { calendarAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function AddEventModal({ onClose, onSuccess, year }) {
  const [formData, setFormData] = useState({
    title: '',
    type: 'Event',
    date: '',
    time: '',
    description: '',
    courseId: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const TYPES = ['Assignment', 'Assessment', 'Exam', 'Project', 'Event'];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.date || !formData.type) {
      return toast.error('Please fill all required fields');
    }

    try {
      setIsSubmitting(true);
      const payload = { ...formData, year };
      if (!payload.courseId) delete payload.courseId;
      
      const { data } = await calendarAPI.create(payload);
      toast.success('Event added successfully!');
      onSuccess(data.event);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add event');
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalContent = (
    <AnimatePresence>
      <motion.div 
        className="premium-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => e.target === e.currentTarget && !isSubmitting && onClose()}
      >
        <motion.div 
          className="premium-modal"
          style={{ width: '100%', maxWidth: '500px', borderRadius: '20px' }}
          initial={{ scale: 0.96, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 20 }}
          transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}
        >
          <div className="premium-modal-header-sticky">
            <div>
              <h3 className="premium-modal-title">Add Calendar Event</h3>
              <p style={{ fontSize: 13, color: 'var(--mid)', marginTop: 2 }}>Schedule an upcoming deadline or event.</p>
            </div>
            <button type="button" className="premium-modal-close" onClick={onClose} disabled={isSubmitting}>
              <Icon name="x" size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="premium-modal-body" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--dark)', marginBottom: 6 }}>Event Title *</label>
                <input 
                  type="text" 
                  name="title"
                  className="premium-input" 
                  placeholder="e.g. Midterm Physics Exam" 
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--dark)', marginBottom: 6 }}>Event Type *</label>
                  <select name="type" className="premium-input" value={formData.type} onChange={handleChange} required>
                    {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--dark)', marginBottom: 6 }}>Date *</label>
                  <input 
                    type="date" 
                    name="date"
                    className="premium-input" 
                    value={formData.date}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--dark)', marginBottom: 6 }}>Time (Optional)</label>
                <input 
                  type="time" 
                  name="time"
                  className="premium-input" 
                  value={formData.time}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--dark)', marginBottom: 6 }}>Description (Optional)</label>
                <textarea 
                  name="description"
                  className="premium-input" 
                  placeholder="Additional details..." 
                  value={formData.description}
                  onChange={handleChange}
                  style={{ minHeight: '80px', resize: 'vertical' }}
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
              disabled={isSubmitting}
            >
              Cancel
            </motion.button>
            <motion.button 
              type="button" 
              whileHover={{ scale: 1.02 }} 
              whileTap={{ scale: 0.98 }} 
              className="premium-btn premium-btn-primary" 
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <><span className="spinner-small" style={{width: 14, height: 14, marginRight: 6}}/> Adding...</>
              ) : (
                <>Add Event</>
              )}
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
