import { motion } from 'framer-motion';
import { Icon } from '../layout/Icons';
import { Card, Btn } from '../layout/UI';
import { fmtDate } from '../../utils/helpers';

export default function LessonCard({ lesson, onOpen, onEdit, onDelete }) {
  const fileCount = lesson.materials.filter(m => m.type === 'file').length;
  const linkCount = lesson.materials.filter(m => m.type === 'link').length;

  return (
    <Card className="premium-lesson-card">
      <div className="lesson-folder-icon">
        <Icon name="folder" size={32} color="var(--accent)" />
      </div>
      
      <div className="lesson-content">
        <div className="lesson-header-row">
          <h3 className="lesson-title">{lesson.title}</h3>
          <div className="lesson-badges">
            {fileCount > 0 && <span className="lesson-badge files"><Icon name="file" size={10}/> {fileCount} Files</span>}
            {linkCount > 0 && <span className="lesson-badge links"><Icon name="link" size={10}/> {linkCount} Links</span>}
          </div>
        </div>
        
        <p className="lesson-desc">{lesson.description || 'No description provided.'}</p>
        
        <div className="lesson-footer">
          <span className="lesson-updated">Updated {fmtDate(lesson.updatedAt || lesson.uploadedAt)}</span>
          <div className="lesson-actions">
             <Btn size="sm" variant="ghost" icon="edit" onClick={(e) => { e.stopPropagation(); onEdit(lesson); }} />
             <Btn size="sm" variant="danger" icon="trash" onClick={(e) => { e.stopPropagation(); onDelete(lesson._id); }} />
             <Btn size="sm" variant="primary" icon="chevron-right" onClick={() => onOpen(lesson)}>Open</Btn>
          </div>
        </div>
      </div>
    </Card>
  );
}
