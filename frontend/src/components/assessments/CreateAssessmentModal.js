import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Icon } from '../layout/Icons';
import { assessmentAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function CreateAssessmentModal({ courses, onClose, onSuccess }) {
  const [tab, setTab] = useState('manual'); // 'manual' | 'bulk'
  
  // Assessment Details Form
  const [form, setForm] = useState({
    title: '',
    course: courses.length > 0 ? courses[0]._id : '',
    passKey: '',
    duration: 30,
    maxAttempts: 1,
    questions: []
  });

  // Manual Question Form
  const [newQ, setNewQ] = useState({
    question: '',
    options: ['', '', '', ''],
    correctIdx: 0,
    marks: 1
  });

  // Bulk Upload State
  const [file, setFile] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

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
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelection(e.target.files[0]);
    }
  };

  const handleFileSelection = (selectedFile) => {
    const validTypes = ['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
    if (!validTypes.includes(selectedFile.type) && !selectedFile.name.match(/\.(csv|xls|xlsx)$/i)) {
      toast.error('Please upload a valid CSV or Excel file');
      return;
    }
    setFile(selectedFile);
    setPreviewData(null);
  };

  const processFile = async () => {
    if (!file) return;
    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append('mcqFile', file);
      
      const { data } = await assessmentAPI.bulkPreview(formData);
      setPreviewData(data);
      if (data.errors?.length) {
        toast.error(`Found ${data.errors.length} errors in file`);
      } else {
        toast.success(`Valid questions: ${data.validQuestions.length}`);
      }
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to process file');
    } finally {
      setIsUploading(false);
    }
  };

  const removeInvalidRows = () => {
    if (previewData) {
      setPreviewData({ ...previewData, errors: [] });
      toast.success('Invalid rows ignored');
    }
  };

  const addManualQuestion = () => {
    if (!newQ.question.trim() || newQ.options.some(o => !o.trim())) {
      return toast.error('Please fill all question fields');
    }
    const q = {
      question: newQ.question,
      options: newQ.options.map((text, i) => ({ text, isCorrect: i === newQ.correctIdx })),
      marks: newQ.marks
    };
    setForm(f => ({ ...f, questions: [...f.questions, q] }));
    setNewQ({ question: '', options: ['', '', '', ''], correctIdx: 0, marks: 1 });
  };

  const removeManualQuestion = (index) => {
    setForm(f => ({ ...f, questions: f.questions.filter((_, i) => i !== index) }));
  };

  const downloadTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8,Question,OptionA,OptionB,OptionC,OptionD,CorrectAnswer,Marks\nWhat is DBMS?,Database,Network,Compiler,OS,A,1";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "mcq_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.course || !form.passKey) {
      return toast.error('Please fill all required assessment details');
    }

    let finalQuestions = [...form.questions];
    if (tab === 'bulk' && previewData?.validQuestions?.length) {
      finalQuestions = [...finalQuestions, ...previewData.validQuestions];
    }

    if (finalQuestions.length === 0) {
      return toast.error('Assessment must have at least one valid question');
    }

    try {
      setIsSubmitting(true);
      const payload = { ...form, questions: finalQuestions };
      await onSuccess(payload);
    } catch (e) {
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
          {/* Sticky Header */}
          <div className="premium-modal-header-sticky">
            <div>
              <h3 className="premium-modal-title">Create New Assessment</h3>
              <p style={{ fontSize: 13, color: 'var(--mid)', marginTop: 2 }}>Configure test details and add questions</p>
            </div>
            <button type="button" className="premium-modal-close" onClick={onClose} disabled={isSubmitting}>
              <Icon name="x" size={18} />
            </button>
          </div>

          {/* Scrollable Body */}
          <form id="assessment-form" onSubmit={handleSubmit} className="premium-modal-body" style={{ padding: '32px' }}>
            <div className="premium-form-section" style={{ gap: '20px' }}>
              
              <div className="premium-input-group">
                <label className="premium-label" style={{ marginBottom: '4px' }}>Assessment Title <span style={{color:'var(--error)'}}>*</span></label>
                <input 
                  required
                  className="premium-input" 
                  placeholder="e.g. Midterm Examination"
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
                  <label className="premium-label" style={{ marginBottom: '4px' }}>Pass Key <span style={{color:'var(--error)'}}>*</span></label>
                  <input 
                    required
                    className="premium-input" 
                    placeholder="e.g. EXAM2026"
                    value={form.passKey}
                    onChange={e => setForm({...form, passKey: e.target.value})}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="premium-form-grid">
                <div className="premium-input-group">
                  <label className="premium-label" style={{ marginBottom: '4px' }}>Duration (min) <span style={{color:'var(--error)'}}>*</span></label>
                  <input 
                    required
                    type="number" 
                    className="premium-input"
                    min="1"
                    value={form.duration}
                    onChange={e => setForm({...form, duration: Number(e.target.value)})}
                    disabled={isSubmitting}
                  />
                </div>

                <div className="premium-input-group">
                  <label className="premium-label" style={{ marginBottom: '4px' }}>Max Attempts <span style={{color:'var(--error)'}}>*</span></label>
                  <input 
                    required
                    type="number" 
                    className="premium-input"
                    min="1"
                    value={form.maxAttempts}
                    onChange={e => setForm({...form, maxAttempts: Number(e.target.value)})}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

            </div>

            {/* Question Entry Tabs */}
            <div className="premium-tabs-wrapper" style={{ marginTop: '24px' }}>
              <div className="premium-tabs">
                <button type="button" className={`premium-tab ${tab === 'manual' ? 'active' : ''}`} onClick={() => setTab('manual')}>📝 Manual Questions</button>
                <button type="button" className={`premium-tab ${tab === 'bulk' ? 'active' : ''}`} onClick={() => setTab('bulk')}>📁 Bulk Upload</button>
              </div>
            </div>

            {/* Manual Tab Content */}
            {tab === 'manual' && (
              <div className="tab-content fade-in">
                <div className="premium-form-section" style={{ background: 'var(--bg)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border)' }}>
                  <div className="premium-input-group">
                    <label className="premium-label" style={{ marginBottom: '4px' }}>Question Text</label>
                    <textarea 
                      className="premium-input" 
                      placeholder="Enter your question here..."
                      style={{ resize: 'vertical', minHeight: '80px' }}
                      value={newQ.question}
                      onChange={e => setNewQ(q => ({ ...q, question: e.target.value }))}
                      disabled={isSubmitting}
                    />
                  </div>
                  
                  <div className="premium-form-grid">
                    {newQ.options.map((opt, i) => (
                      <div key={i} className="premium-input-group">
                        <label className="premium-label" style={{ marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <input 
                            type="radio" 
                            name="correctOption"
                            checked={newQ.correctIdx === i} 
                            onChange={() => setNewQ(q => ({ ...q, correctIdx: i }))} 
                            style={{ accentColor: 'var(--sky)', cursor: 'pointer', width: 16, height: 16 }}
                          />
                          Option {String.fromCharCode(65 + i)} {newQ.correctIdx === i && <span style={{ color: 'var(--sky)', fontSize: '10px' }}>(Correct)</span>}
                        </label>
                        <input 
                          className="premium-input" 
                          placeholder={`Enter Option ${String.fromCharCode(65 + i)}...`}
                          value={opt}
                          onChange={e => setNewQ(q => ({ ...q, options: q.options.map((o, j) => j === i ? e.target.value : o) }))}
                          disabled={isSubmitting}
                        />
                      </div>
                    ))}
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 8 }}>
                    <div className="premium-input-group" style={{ width: '120px' }}>
                      <label className="premium-label" style={{ marginBottom: '4px' }}>Marks</label>
                      <input 
                        type="number" 
                        className="premium-input" 
                        min="1"
                        value={newQ.marks}
                        onChange={e => setNewQ(q => ({ ...q, marks: Number(e.target.value) }))}
                        disabled={isSubmitting}
                      />
                    </div>
                    <button type="button" className="premium-btn premium-btn-secondary" onClick={addManualQuestion} disabled={isSubmitting} style={{ padding: '10px 16px' }}>
                      <Icon name="plus" size={16} /> Add Question
                    </button>
                  </div>
                </div>

                {form.questions.length > 0 && (
                  <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <label className="premium-label">Added Questions ({form.questions.length})</label>
                    {form.questions.map((q, i) => (
                      <div key={i} style={{ background: 'white', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                        <div style={{ background: 'var(--pastel)', color: 'var(--sky)', fontWeight: 800, fontSize: '12px', padding: '4px 8px', borderRadius: '6px' }}>Q{i + 1}</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, color: 'var(--dark)', marginBottom: '8px', fontSize: '14px', lineHeight: 1.4 }}>{q.question}</div>
                          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', fontSize: '12px' }}>
                            <span style={{ color: 'var(--mid)' }}>Marks: <strong style={{ color: 'var(--dark)' }}>{q.marks}</strong></span>
                            <span style={{ color: 'var(--mid)' }}>Correct: <strong style={{ color: '#16a34a' }}>{String.fromCharCode(65 + q.options.findIndex(o => o.isCorrect))}</strong></span>
                          </div>
                        </div>
                        <button type="button" onClick={() => removeManualQuestion(i)} style={{ background: '#FFF1F2', color: 'var(--error)', border: 'none', width: '28px', height: '28px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Bulk Tab Content */}
            {tab === 'bulk' && (
              <div className="tab-content fade-in">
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
                    padding: '32px 16px',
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
                    accept=".csv,.xls,.xlsx"
                    disabled={isSubmitting}
                  />
                  
                  {file ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'white', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', width: '100%', maxWidth: '400px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--pastel)', color: 'var(--sky)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Icon name="file" size={16} />
                        </div>
                        <div style={{ textAlign: 'left', overflow: 'hidden' }}>
                          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--dark)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{file.name}</div>
                          <div style={{ fontSize: '11px', color: 'var(--mid)' }}>{(file.size / 1024).toFixed(0)} KB</div>
                        </div>
                      </div>
                      <button 
                        type="button" 
                        onClick={(e) => { e.stopPropagation(); setFile(null); setPreviewData(null); }}
                        style={{ background: '#FFF1F2', color: 'var(--error)', border: 'none', width: '28px', height: '28px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginLeft: '10px' }}
                        disabled={isSubmitting}
                      >
                        <Icon name="trash" size={14} />
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'white', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--sky)', boxShadow: '0 2px 8px rgba(125,211,252,0.1)' }}>
                        <Icon name="upload" size={24} />
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--dark)', marginBottom: '4px' }}>
                          Click to upload or drag & drop MCQ File
                        </p>
                        <p style={{ fontSize: '12px', color: 'var(--mid)' }}>
                          CSV, XLS, XLSX formats supported
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '16px' }}>
                  <button type="button" className="premium-btn premium-btn-secondary" onClick={downloadTemplate} style={{ padding: '8px 16px', fontSize: '13px' }}>
                    <Icon name="download" size={14} /> Download Sample Template
                  </button>
                  {file && !previewData && (
                    <button type="button" className="premium-btn premium-btn-primary" onClick={processFile} disabled={isUploading} style={{ padding: '8px 16px', fontSize: '13px' }}>
                      {isUploading ? 'Processing...' : 'Preview Upload'}
                    </button>
                  )}
                </div>

                {previewData && (
                  <div className="preview-results fade-in" style={{ marginTop: '24px' }}>
                    <div className="premium-form-grid" style={{ marginBottom: '16px' }}>
                      <div style={{ background: 'var(--mint)', border: '1px solid #4ade80', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                        <div style={{ fontSize: '24px', fontWeight: 800, color: '#16a34a' }}>{previewData.validQuestions?.length || 0}</div>
                        <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--mid)', textTransform: 'uppercase' }}>Valid Questions</div>
                      </div>
                      <div style={{ background: '#FFF1F2', border: '1px solid var(--error)', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                        <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--error)' }}>{previewData.errors?.length || 0}</div>
                        <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--mid)', textTransform: 'uppercase' }}>Validation Errors</div>
                      </div>
                    </div>

                    {previewData.errors?.length > 0 && (
                      <div style={{ background: '#FFF1F2', border: '1px solid rgba(251,113,133,0.2)', borderRadius: '12px', padding: '16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                          <h4 style={{ color: 'var(--error)', fontWeight: 700, fontSize: '13px', margin: 0 }}>Validation Issues Found</h4>
                          <button type="button" className="premium-btn premium-btn-danger" onClick={removeInvalidRows} style={{ padding: '6px 12px', fontSize: '12px', height: 'auto' }}>
                            Ignore Invalid Rows
                          </button>
                        </div>
                        <div style={{ maxHeight: '120px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {previewData.errors.map((err, idx) => (
                            <div key={idx} style={{ fontSize: '12px', color: '#be123c', background: 'white', padding: '6px 10px', borderRadius: '6px', border: '1px solid rgba(251,113,133,0.1)' }}>
                              ⚠️ {err}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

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
              form="assessment-form" 
              whileHover={{ scale: 1.02 }} 
              whileTap={{ scale: 0.98 }} 
              className="premium-btn premium-btn-primary" 
              disabled={isSubmitting}
              style={{ minWidth: '160px' }}
            >
              {isSubmitting ? (
                <><span className="spinner-small" style={{width: 14, height: 14, marginRight: 6}}/> Processing...</>
              ) : (
                <>Save Assessment</>
              )}
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
