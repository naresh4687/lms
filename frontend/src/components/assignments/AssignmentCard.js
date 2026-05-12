import React from 'react';
import { Btn, ProgressBar } from '../layout/UI';
import { Icon } from '../layout/Icons';
import { fmtDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function AssignmentCard({ assignment: a, onReview, onEdit, onDelete }) {
  const total = 62; // Hardcoded class strength from existing implementation
  const sub = a.submissions?.length || 0;
  const late = a.submissions?.filter(s => s.isLate).length || 0;
  const isClosed = new Date() > new Date(a.deadline);

  const viewFile = (file) => {
    const fileUrl = a?.questionFile?.fileUrl || a?.questionFile?.url || a?.fileUrl;

    if (!fileUrl) {
      toast.error("Question paper file not available");
      return;
    }

    const API_BASE = process.env.REACT_APP_API_URL?.replace("/api", "") || "http://localhost:5000";
    
    const finalUrl = fileUrl.startsWith("http")
      ? fileUrl
      : `${API_BASE}${fileUrl.startsWith('/') ? fileUrl : '/' + fileUrl}`;

    const isDoc = file.fileType?.includes('word') || file.fileType?.includes('powerpoint') || file.title?.match(/\.(doc|docx|ppt|pptx)$/i);
    const targetUrl = isDoc 
      ? `https://docs.google.com/gview?url=${encodeURIComponent(finalUrl)}&embedded=true` 
      : finalUrl;
      
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="premium-course-card">
      <div className="course-card-header" style={{ marginBottom: '16px' }}>
        <div style={{ flex: 1 }}>
          <div className="course-badges">
            <span className="course-badge" style={{ borderColor: 'var(--sky)', color: 'var(--sky)' }}>
              {a.course?.code || a.course}
            </span>
            <span className="course-badge">
              <Icon name="clock" size={12} /> Due {fmtDate(a.deadline)}
            </span>
            <span className={`course-badge ${isClosed ? 'faculty-badge' : ''}`} style={{ 
              background: isClosed ? '#FFF1F2' : 'var(--mint)', 
              color: isClosed ? 'var(--error)' : '#16a34a' 
            }}>
              {isClosed ? 'Closed' : 'Active'}
            </span>
          </div>
          <h3 className="course-title">{a.title}</h3>
          {a.questionFile && (
            <div style={{ marginTop: '12px' }}>
              <Btn size="sm" variant="secondary" icon="file" onClick={() => viewFile(a.questionFile)}>
                View Question Paper
              </Btn>
            </div>
          )}
        </div>
        <div className="course-actions-quick" style={{ opacity: 1 }}>
          <button className="quick-btn" title="Edit" onClick={() => onEdit(a)}>
            <Icon name="edit" size={14} />
          </button>
          <button className="quick-btn danger" title="Delete" onClick={() => onDelete(a._id)}>
            <Icon name="trash" size={14} />
          </button>
        </div>
      </div>
      
      <div className="course-card-body">
        <div style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '12px', fontWeight: 600, color: 'var(--mid)' }}>
            <span>{sub} Submissions</span>
            <span>{a.maxMarks} Marks</span>
          </div>
          <ProgressBar value={sub} max={total} />
          {late > 0 && <div style={{ fontSize: '11px', color: 'var(--warn)', marginTop: '6px', fontWeight: 600 }}>{late} late submission{late > 1 ? 's' : ''}</div>}
        </div>
      </div>

      <div className="course-card-footer">
        <div className="course-stats">
          <div className="stat-item">
            <span className="course-date">Created {fmtDate(a.createdAt)}</span>
          </div>
        </div>
        <Btn size="sm" variant="primary" icon="eye" onClick={() => onReview(a._id)}>
          Grade Submissions
        </Btn>
      </div>
    </div>
  );
}
