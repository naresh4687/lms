import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Icon } from '../layout/Icons';
import { calendarAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function EventDetailsModal({ event, onClose, onDelete, onEdit }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: event.title || '',
    type: event.type || 'Event',
    date: event.date || '',
    time: event.time || '',
    description: event.description || '',
  });

  const TYPES = ['Assignment', 'Assessment', 'Exam', 'Project', 'Event'];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.date || !formData.type) {
      return toast.error('Please fill all required fields');
    }

    try {
      setIsSubmitting(true);
      const { data } = await calendarAPI.update(event._id, formData);
      toast.success('Event updated successfully!');
      onEdit(data.event);
      setIsEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update event');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    
    try {
      setIsDeleting(true);
      await calendarAPI.delete(event._id);
      toast.success('Event deleted successfully');
      onDelete(event._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete event');
    } finally {
      setIsDeleting(false);
    }
  };

  const getEventColor = (type) => {
    const colors = {
      'Assignment': '#e11d48',
      'Assessment': '#7c3aed',
      'Exam': '#0284c7',
      'Project': '#ea580c',
      'Event': '#16a34a'
    };
    return colors[type] || 'var(--dark)';
  };

  const modalContent = (
    <AnimatePresence>
      <motion.div 
        className="premium-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => e.target === e.currentTarget && !isDeleting && onClose()}
      >
        <motion.div 
          className="premium-modal"
          style={{ width: '100%', maxWidth: '440px', borderRadius: '20px' }}
          initial={{ scale: 0.96, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 20 }}
          transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}
        >
          <div className="premium-modal-header-sticky" style={{ borderBottom: 'none', paddingBottom: 0 }}>
            <div>
              <span style={{ 
                background: getEventColor(event.type) + '22', 
                color: getEventColor(event.type), 
                padding: '4px 10px', 
                borderRadius: '20px', 
                fontSize: 12, 
                fontWeight: 700 
              }}>
                {event.type}
              </span>
            </div>
            <button type="button" className="premium-modal-close" onClick={onClose} disabled={isDeleting}>
              <Icon name="x" size={18} />
            </button>
          </div>

          <div className="premium-modal-body" style={{ padding: '16px 24px 24px' }}>
            {isEditing ? (
              <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--dark)', marginBottom: 6 }}>Event Title *</label>
                  <input type="text" name="title" className="premium-input" value={formData.title} onChange={handleChange} required />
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
                    <input type="date" name="date" className="premium-input" value={formData.date} onChange={handleChange} required />
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--dark)', marginBottom: 6 }}>Time</label>
                  <input type="time" name="time" className="premium-input" value={formData.time} onChange={handleChange} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: 'var(--dark)', marginBottom: 6 }}>Description</label>
                  <textarea name="description" className="premium-input" value={formData.description} onChange={handleChange} style={{ minHeight: '80px', resize: 'vertical' }} />
                </div>
              </form>
            ) : (
              <>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: 'var(--dark)', marginBottom: 16 }}>{event.title}</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--mid)', fontSize: 14 }}>
                    <Icon name="calendar" size={16} />
                    <span style={{ fontWeight: 600 }}>{new Date(event.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                  {event.time && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--mid)', fontSize: 14 }}>
                      <Icon name="clock" size={16} />
                      <span style={{ fontWeight: 600 }}>{event.time}</span>
                    </div>
                  )}
                  {event.description && (
                    <div style={{ display: 'flex', gap: 10, color: 'var(--mid)', fontSize: 14, marginTop: 4 }}>
                      <div style={{ marginTop: 2 }}><Icon name="info" size={16} /></div>
                      <p style={{ lineHeight: 1.5, margin: 0 }}>{event.description}</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <div className="premium-modal-footer" style={{ justifyContent: 'space-between' }}>
            {!isEditing ? (
              <button 
                type="button" 
                className="premium-btn" 
                style={{ background: '#FFF1F2', color: 'var(--error)', border: 'none', padding: '8px 16px' }}
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete Event'}
              </button>
            ) : (
              <button 
                type="button" 
                className="premium-btn" 
                style={{ background: 'var(--bg)', color: 'var(--dark)', border: '1px solid var(--border)', padding: '8px 16px' }}
                onClick={() => setIsEditing(false)}
                disabled={isSubmitting}
              >
                Cancel Edit
              </button>
            )}
            
            <div style={{ display: 'flex', gap: 8 }}>
              {!isEditing ? (
                <motion.button 
                  type="button" 
                  whileHover={{ scale: 1.02 }} 
                  whileTap={{ scale: 0.98 }} 
                  className="premium-btn premium-btn-primary" 
                  onClick={() => setIsEditing(true)} 
                  disabled={isDeleting}
                >
                  Edit Event
                </motion.button>
              ) : (
                <motion.button 
                  type="button" 
                  whileHover={{ scale: 1.02 }} 
                  whileTap={{ scale: 0.98 }} 
                  className="premium-btn premium-btn-primary" 
                  onClick={handleEditSubmit} 
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Saving...' : 'Save Changes'}
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
