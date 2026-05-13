import { motion } from 'framer-motion';
import { Icon } from '../layout/Icons';
import { fmtDate, fmtSize, FILE_COLORS } from '../../utils/helpers';
import { Card, Btn } from '../layout/UI';
import toast from 'react-hot-toast';

export default function MaterialCard({ material, onDelete, courseId }) {
  const isLink = material.type === 'link';
  const isYouTube = isLink && (material.url?.includes('youtube.com') || material.url?.includes('youtu.be'));
  
  const fi = isYouTube
    ? { icon: '🎬', bg: '#FEF2F2', color: '#EF4444' }
    : isLink 
      ? { icon: '🔗', bg: '#E0F2FE', color: '#0284c7' } 
      : (FILE_COLORS[material.fileType] || FILE_COLORS.other);

  const handleOpen = async () => {
    // Resolve file URL from multiple possible fields
    let fileUrl = isLink
      ? (material.url)
      : (material.fileUrl || material.url || material.path);

    if (!fileUrl) {
      toast.error("File URL not available");
      return;
    }

    // Convert relative backend paths (e.g. /uploads/file.pdf) to absolute URLs
    const API_BASE = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api').replace('/api', '');

    let finalUrl = fileUrl.startsWith('http')
      ? fileUrl
      : `${API_BASE}${fileUrl.startsWith('/') ? fileUrl : '/' + fileUrl}`;

    if (!isLink) {
      if (['doc', 'docx', 'ppt', 'pptx'].includes(material.fileType)) {
        // Use Google Docs Viewer for Office documents
        finalUrl = `https://docs.google.com/gview?url=${encodeURIComponent(finalUrl)}&embedded=true`;
      }
    }

    // Track download/view
    try {
      courseAPI.trackDownload(courseId, material._id, material.lessonId);
    } catch (e) {
      console.error("Failed to track download", e);
    }

    console.log('Opening file URL:', finalUrl);
    window.open(finalUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDesktopDownload = async () => {
    let fileUrl = isLink
      ? (material.url)
      : (material.fileUrl || material.url || material.path);

    if (!fileUrl || isLink) return;

    const API_BASE = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api').replace('/api', '');
    let finalUrl = fileUrl.startsWith('http') ? fileUrl : `${API_BASE}${fileUrl.startsWith('/') ? fileUrl : '/' + fileUrl}`;

    try {
      const res = await window.electron.invoke('save-file', { url: finalUrl, filename: material.title });
      if (res.success) {
        toast.success('File saved to ' + res.path);
        window.electron.invoke('show-notification', { title: 'Download Complete', body: material.title + ' has been saved.' });
      }
    } catch (e) {
      toast.error('Download failed');
    }
  };

  return (
    <Card className="premium-material-card">
      <div className="material-icon-wrapper" style={{ background: fi.bg, color: fi.color }}>
        {isLink ? <Icon name="link" size={20} /> : <span style={{ fontSize: 24 }}>{fi.icon}</span>}
      </div>
      
      <div className="material-content">
        <div className="material-title">{material.title}</div>
        <div className="material-meta">
          {isLink ? (
            <span className="material-domain">
              <Icon name="globe" size={12}/> {new URL(material.url).hostname.replace('www.', '')}
            </span>
          ) : (
            <>
              {material.size ? <span className="material-size">{fmtSize(material.size)}</span> : null}
              {material.size && <span className="meta-dot">•</span>}
            </>
          )}
          <span className="material-date">Added {fmtDate(material.uploadedAt)}</span>
          {material.downloads > 0 && (
            <>
              <span className="meta-dot">•</span>
              <span className="material-downloads" title="Views/Downloads">
                <Icon name="eye" size={12}/> {material.downloads}
              </span>
            </>
          )}
          {material.fileType && !isLink && (
            <>
              <span className="meta-dot">•</span>
              <span className="material-type-badge">{material.fileType.toUpperCase()}</span>
            </>
          )}
          {isLink && material.fileType && (
            <>
              <span className="meta-dot">•</span>
              <span className="material-type-badge" style={{ background: isYouTube ? '#FEE2E2' : undefined, color: isYouTube ? '#EF4444' : undefined }}>
                {isYouTube ? 'YOUTUBE' : material.fileType}
              </span>
            </>
          )}
        </div>
      </div>
      
      <div className="material-actions">
        <Btn size="sm" variant="ghost" icon="external-link" onClick={handleOpen}>
          Open
        </Btn>
        {window.electron && !isLink && (
          <Btn size="sm" variant="ghost" icon="download" onClick={handleDesktopDownload} title="Save to PC" />
        )}
        <Btn size="sm" variant="danger" icon="trash" onClick={() => onDelete(courseId, material._id, material.lessonId)} />
      </div>
    </Card>
  );
}
