import { fmtDate } from '../../utils/helpers';
import { Btn } from '../layout/UI';

export default function AssessmentCard({ assessment, onAttempt, onEdit, onDelete, onResults }) {
  const { _id, title, course, duration, questions, maxAttempts, passKey, isActive, createdAt } = assessment;

  return (
    <div className="premium-assessment-card">
      <div className="premium-assessment-header">
        <div>
          <div className="premium-assessment-badges">
            <span className="premium-badge course-badge">{course?.code || 'N/A'}</span>
            <span className={`premium-badge status-badge ${isActive ? 'active' : 'draft'}`}>
              {isActive ? 'Active' : 'Draft'}
            </span>
          </div>
          <h3 className="premium-assessment-title">{title}</h3>
        </div>
        <div className="premium-assessment-actions">
          <Btn size="sm" variant="lavender" onClick={() => onAttempt(assessment)}>Attempt</Btn>
          <div className="premium-quick-actions">
            {onResults && <button className="quick-btn" title="Results" onClick={() => onResults(_id)}>📊</button>}
            <button className="quick-btn" title="Edit" onClick={() => onEdit && onEdit(assessment)}>✏️</button>
            <button className="quick-btn danger" title="Delete" onClick={() => onDelete(_id)}>🗑️</button>
          </div>
        </div>
      </div>

      <div className="premium-assessment-body">
        <div className="premium-assessment-stat">
          <span className="stat-label">Questions</span>
          <span className="stat-value">{questions?.length || 0}</span>
        </div>
        <div className="premium-assessment-stat">
          <span className="stat-label">Duration</span>
          <span className="stat-value">{duration} min</span>
        </div>
        <div className="premium-assessment-stat">
          <span className="stat-label">Max Attempts</span>
          <span className="stat-value">{maxAttempts}</span>
        </div>
        <div className="premium-assessment-stat">
          <span className="stat-label">Pass Key</span>
          <span className="stat-value passkey">{passKey}</span>
        </div>
      </div>

      <div className="premium-assessment-footer">
        <span className="premium-assessment-date">Created {fmtDate(createdAt)}</span>
      </div>
    </div>
  );
}
