import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Icon } from '../layout/Icons';

export default function CreateAssignmentModal({ onClose, onSave, courses, initialData = null }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    course: courses.length > 0 ? courses[0]._id : '',
    deadline: '',
    maxMarks: 20
  });
  
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    
    if (initialData) {
      setForm({
        title: initialData.title || '',
        description: initialData.description || '',
        course: initialData.course?._id || initialData.course || (courses.length > 0 ? courses[0]._id : ''),
        deadline: initialData.deadline?.slice(0, 16) || '', // To format datetime-local
        maxMarks: initialData.maxMarks || 20
      });
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [initialData, courses]);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (f) => {
    const validExtensions = ['.pdf', '.doc', '.docx', '.ppt', '.pptx'];
    const fileName = f.name.toLowerCase();
    const isValid = validExtensions.some(ext => fileName.endsWith(ext));
    
    if (isValid) {
      setFile(f);
    } else {
      alert('Invalid file type. Please upload PDF, DOC, DOCX, PPT, or PPTX.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const formData = new FormData();
    formData.append('title', form.title);
    formData.append('description', form.description);
    formData.append('course', form.course);
    formData.append('deadline', form.deadline);
    formData.append('maxMarks', form.maxMarks);
    
    if (file) {
      formData.append('questionFile', file);
    }

    try {
      await onSave(formData, initialData?._id);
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
          style={{ width: '100%', maxWidth: '680px', maxHeight: '90vh', borderRadius: '20px' }}
          initial={{ scale: 0.96, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 20 }}
          transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}
        >
          <div className="premium-modal-header-sticky">
            <h3 className="premium-modal-title">
              {initialData ? 'Edit Assignment' : 'Create New Assignment'}
            </h3>
            <button type="button" className="premium-modal-close" onClick={onClose} disabled={isSubmitting}>
              <Icon name="x" size={18} />
            </button>
          </div>

          <form id="assignment-form" onSubmit={handleSubmit} className="premium-modal-body" style={{ padding: '32px' }}>
            <div className="premium-form-section" style={{ gap: '20px' }}>
              
              <div className="premium-input-group">
                <label className="premium-label" style={{ marginBottom: '4px' }}>Assignment Title <span style={{color:'var(--error)'}}>*</span></label>
                <input 
                  required 
                  className="premium-input" 
                  placeholder="e.g. Data Structures Mid-Term Assignment"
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
                      value={form.course}
                      onChange={e => setForm({...form, course: e.target.value})}
                      disabled={isSubmitting}
                      style={{ appearance: 'none', cursor: 'pointer' }}
                    >
                      <option value="" disabled>Select a course</option>
                      {courses.map(c => <option key={c._id} value={c._id}>{c.code} - {c.name}</option>)}
                    </select>
                    <div className="select-arrow"><Icon name="chevron-down" size={14} color="var(--mid)"/></div>
                  </div>
                </div>
                <div className="premium-input-group">
                  <label className="premium-label" style={{ marginBottom: '4px' }}>Max Marks <span style={{color:'var(--error)'}}>*</span></label>
                  <input 
                    required 
                    type="number" 
                    className="premium-input"
                    min="1"
                    value={form.maxMarks}
                    onChange={e => setForm({...form, maxMarks: e.target.value})}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="premium-input-group">
                <label className="premium-label" style={{ marginBottom: '4px' }}>Deadline <span style={{color:'var(--error)'}}>*</span></label>
                <input 
                  required 
                  type="datetime-local" 
                  className="premium-input"
                  value={form.deadline}
                  onChange={e => setForm({...form, deadline: e.target.value})}
                  disabled={isSubmitting}
                />
              </div>

              <div className="premium-input-group">
                <label className="premium-label" style={{ marginBottom: '4px' }}>Description & Instructions</label>
                <textarea 
                  className="premium-input" 
                  style={{ resize: 'vertical', minHeight: '100px' }}
                  placeholder="Provide details about the assignment..."
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                  disabled={isSubmitting}
                />
              </div>

              <div className="premium-input-group">
                <label className="premium-label" style={{ marginBottom: '4px' }}>Upload Question File (Optional)</label>
                <div 
                  className={`drag-drop-zone ${isDragging ? 'dragging' : ''}`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => !isSubmitting && fileInputRef.current?.click()}
                  style={{
                    border: `1.5px dashed ${isDragging ? 'var(--sky)' : 'var(--border)'}`,
                    background: isDragging ? 'var(--pastel)' : 'var(--bg)',
                    borderRadius: '12px',
                    padding: '20px 16px',
                    textAlign: 'center',
                    cursor: isSubmitting ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s ease',
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: isSubmitting ? 0.7 : 1
                  }}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    style={{ display: 'none' }}
                    accept=".pdf,.doc,.docx,.ppt,.pptx"
                    disabled={isSubmitting}
                  />
                  
                  {file ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'white', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', width: '100%' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--pastel)', color: 'var(--sky)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Icon name="file" size={16} />
                        </div>
                        <div style={{ textAlign: 'left', overflow: 'hidden' }}>
                          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--dark)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{file.name}</div>
                          <div style={{ fontSize: '11px', color: 'var(--mid)' }}>{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                        </div>
                      </div>
                      <button 
                        type="button" 
                        onClick={(e) => { e.stopPropagation(); setFile(null); }}
                        style={{ background: '#FFF1F2', color: 'var(--error)', border: 'none', width: '28px', height: '28px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginLeft: '10px' }}
                        disabled={isSubmitting}
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'white', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--mid)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                        <Icon name="upload" size={20} />
                      </div>
                      <div style={{ textAlign: 'left' }}>
                        <p style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--dark)', marginBottom: '2px' }}>
                          Click to upload or drag & drop
                        </p>
                        <p style={{ fontSize: '11.5px', color: 'var(--mid)' }}>
                          PDF, DOCX, PPTX (max 10MB)
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                {initialData?.questionFile && !file && (
                  <div style={{ fontSize: '12px', color: 'var(--mid)', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Icon name="file" size={14}/> Current: <span style={{fontWeight: 600, color: 'var(--dark)'}}>{initialData.questionFile.title}</span>
                  </div>
                )}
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
              type="submit" 
              form="assignment-form" 
              whileHover={{ scale: 1.02 }} 
              whileTap={{ scale: 0.98 }} 
              className="premium-btn premium-btn-primary" 
              disabled={isSubmitting}
              style={{ minWidth: '160px' }}
            >
              {isSubmitting ? (
                <><span className="spinner-small" style={{width: 14, height: 14, marginRight: 6}}/> Processing...</>
              ) : (
                <>{initialData ? 'Save Changes' : 'Create Assignment'}</>
              )}
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
