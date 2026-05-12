import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Icon } from '../layout/Icons';

export default function AddReportModal({ courses, onClose, onSave }) {
  const [form, setForm] = useState({
    title: '',
    courseId: '',
    examType: 'CAT 1',
    academicYear: '2026-2027',
    semester: 1,
    maxMarks: 50,
    examDate: '',
    description: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.courseId || !form.examDate) return;
    setIsSubmitting(true);
    await onSave(form);
    setIsSubmitting(false);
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
          style={{ width: '100%', maxWidth: '680px', maxHeight: '90vh', borderRadius: '20px' }}
          initial={{ scale: 0.96, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 20 }}
          transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}
        >
          {/* Sticky Header */}
          <div className="premium-modal-header-sticky">
            <div>
              <h3 className="premium-modal-title">Create New Report</h3>
              <p style={{ fontSize: 13, color: 'var(--mid)', marginTop: 2 }}>Configure report details and upload marks</p>
            </div>
            <button type="button" className="premium-modal-close" onClick={onClose} disabled={isSubmitting}>
              <Icon name="x" size={18} />
            </button>
          </div>

          {/* Scrollable Body */}
          <form id="report-form" onSubmit={handleSubmit} className="premium-modal-body" style={{ padding: '32px' }}>
            <div className="premium-form-section" style={{ gap: '20px' }}>
              
              <div className="premium-input-group">
                <label className="premium-label" style={{ marginBottom: '4px' }}>Report Title <span style={{color:'var(--error)'}}>*</span></label>
                <input 
                  required
                  className="premium-input" 
                  placeholder="e.g., Data Structures CAT 1 Results" 
                  value={form.title} 
                  onChange={e => setForm({...form, title: e.target.value})} 
                  disabled={isSubmitting}
                  autoFocus
                />
              </div>
              
              <div className="premium-form-grid">
                <div className="premium-input-group">
                  <label className="premium-label" style={{ marginBottom: '4px' }}>Course <span style={{color:'var(--error)'}}>*</span></label>
                  <div className="custom-select-wrapper">
                    <select 
                      required
                      className="premium-input" 
                      value={form.courseId} 
                      onChange={e => setForm({...form, courseId: e.target.value})} 
                      disabled={isSubmitting}
                      style={{ appearance: 'none', cursor: 'pointer' }}
                    >
                      <option value="" disabled>Select course</option>
                      {courses.map(c => <option key={c._id} value={c._id}>{c.name} ({c.code})</option>)}
                    </select>
                    <div className="select-arrow"><Icon name="chevron-down" size={14} color="var(--mid)"/></div>
                  </div>
                </div>

                <div className="premium-input-group">
                  <label className="premium-label" style={{ marginBottom: '4px' }}>Exam Type <span style={{color:'var(--error)'}}>*</span></label>
                  <div className="custom-select-wrapper">
                    <select 
                      required
                      className="premium-input" 
                      value={form.examType} 
                      onChange={e => setForm({...form, examType: e.target.value})}
                      disabled={isSubmitting}
                      style={{ appearance: 'none', cursor: 'pointer' }}
                    >
                      <option value="CAT 1">CAT 1</option>
                      <option value="CAT 2">CAT 2</option>
                      <option value="Model Exam">Model Exam</option>
                      <option value="Semester">Semester</option>
                    </select>
                    <div className="select-arrow"><Icon name="chevron-down" size={14} color="var(--mid)"/></div>
                  </div>
                </div>
              </div>

              <div className="premium-form-grid">
                <div className="premium-input-group">
                  <label className="premium-label" style={{ marginBottom: '4px' }}>Academic Year <span style={{color:'var(--error)'}}>*</span></label>
                  <input 
                    required
                    className="premium-input" 
                    placeholder="e.g. 2026-2027" 
                    value={form.academicYear} 
                    onChange={e => setForm({...form, academicYear: e.target.value})} 
                    disabled={isSubmitting}
                  />
                </div>

                <div className="premium-input-group">
                  <label className="premium-label" style={{ marginBottom: '4px' }}>Semester <span style={{color:'var(--error)'}}>*</span></label>
                  <input 
                    required
                    type="number" 
                    min="1" 
                    max="8" 
                    className="premium-input" 
                    value={form.semester} 
                    onChange={e => setForm({...form, semester: Number(e.target.value)})} 
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="premium-form-grid">
                <div className="premium-input-group">
                  <label className="premium-label" style={{ marginBottom: '4px' }}>Maximum Marks <span style={{color:'var(--error)'}}>*</span></label>
                  <input 
                    required
                    type="number" 
                    min="1" 
                    className="premium-input" 
                    value={form.maxMarks} 
                    onChange={e => setForm({...form, maxMarks: Number(e.target.value)})} 
                    disabled={isSubmitting}
                  />
                </div>

                <div className="premium-input-group">
                  <label className="premium-label" style={{ marginBottom: '4px' }}>Exam Date <span style={{color:'var(--error)'}}>*</span></label>
                  <input 
                    required
                    type="date" 
                    className="premium-input" 
                    value={form.examDate} 
                    onChange={e => setForm({...form, examDate: e.target.value})} 
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="premium-input-group">
                <label className="premium-label" style={{ marginBottom: '4px' }}>Description (Optional)</label>
                <textarea 
                  className="premium-input" 
                  placeholder="Add any additional details or remarks" 
                  style={{ resize: 'vertical', minHeight: '80px' }}
                  value={form.description} 
                  onChange={e => setForm({...form, description: e.target.value})}
                  disabled={isSubmitting}
                />
              </div>

            </div>
          </form>

          {/* Sticky Footer */}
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
              type="submit" 
              form="report-form" 
              whileHover={{ scale: 1.02 }} 
              whileTap={{ scale: 0.98 }} 
              className="premium-btn premium-btn-primary" 
              disabled={isSubmitting}
              style={{ minWidth: '160px' }}
            >
              {isSubmitting ? (
                <><span className="spinner-small" style={{width: 14, height: 14, marginRight: 6}}/> Creating...</>
              ) : (
                <><Icon name="check" size={16} style={{ marginRight: '6px' }} /> Create Report</>
              )}
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
