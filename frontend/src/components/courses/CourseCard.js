import { motion } from 'framer-motion';
import { Icon } from '../layout/Icons';
import { getCourseTheme } from '../../utils/courseThemes';

/* ── SVG illustrations for every icon type ─────────────────────────────── */
function CourseIllustration({ icon, size = 40 }) {
  const s = size;
  switch (icon) {

    case 'ai':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="14" stroke="white" strokeWidth="2.5" strokeDasharray="4 3"/>
          <circle cx="32" cy="32" r="6" fill="white" fillOpacity="0.9"/>
          {[0,60,120,180,240,300].map((deg,i) => {
            const r=22, rad=deg*Math.PI/180;
            const x=32+r*Math.cos(rad), y=32+r*Math.sin(rad);
            return <circle key={i} cx={x} cy={y} r="3.5" fill="white" fillOpacity="0.7"/>;
          })}
          {[0,60,120,180,240,300].map((deg,i) => {
            const r=22, rad=deg*Math.PI/180;
            const x=32+r*Math.cos(rad), y=32+r*Math.sin(rad);
            return <line key={i} x1="32" y1="32" x2={x} y2={y} stroke="white" strokeWidth="1.5" strokeOpacity="0.5"/>;
          })}
        </svg>
      );

    case 'web':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          <rect x="4" y="10" width="56" height="44" rx="7" stroke="white" strokeWidth="2.5"/>
          <rect x="4" y="10" width="56" height="13" rx="7" fill="white" fillOpacity="0.18"/>
          <circle cx="14" cy="17" r="2.5" fill="white" fillOpacity="0.8"/>
          <circle cx="22" cy="17" r="2.5" fill="white" fillOpacity="0.5"/>
          <circle cx="30" cy="17" r="2.5" fill="white" fillOpacity="0.3"/>
          <rect x="12" y="30" width="20" height="16" rx="3" fill="white" fillOpacity="0.25"/>
          <rect x="36" y="30" width="16" height="6" rx="2" fill="white" fillOpacity="0.4"/>
          <rect x="36" y="40" width="12" height="6" rx="2" fill="white" fillOpacity="0.25"/>
        </svg>
      );

    case 'data':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          <rect x="8"  y="38" width="10" height="20" rx="3" fill="white" fillOpacity="0.9"/>
          <rect x="22" y="28" width="10" height="30" rx="3" fill="white" fillOpacity="0.7"/>
          <rect x="36" y="18" width="10" height="40" rx="3" fill="white" fillOpacity="0.85"/>
          <rect x="50" y="8"  width="8"  height="50" rx="3" fill="white" fillOpacity="0.6"/>
          <polyline points="13,36 27,26 41,16 54,6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.9"/>
          {[13,27,41,54].map((x,i)=>(
            <circle key={i} cx={x} cy={[36,26,16,6][i]} r="3" fill="white"/>
          ))}
        </svg>
      );

    case 'database':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          <ellipse cx="32" cy="18" rx="22" ry="8" stroke="white" strokeWidth="2.5" fill="white" fillOpacity="0.15"/>
          <path d="M10 18v10c0 4.4 9.8 8 22 8s22-3.6 22-8V18" stroke="white" strokeWidth="2.5"/>
          <path d="M10 28v10c0 4.4 9.8 8 22 8s22-3.6 22-8V28" stroke="white" strokeWidth="2.5"/>
          <ellipse cx="32" cy="48" rx="22" ry="8" stroke="white" strokeWidth="2.5" fill="none"/>
        </svg>
      );

    case 'cloud':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          <path d="M50 38a10 10 0 0 0-2-19.8A14 14 0 0 0 20 28a8 8 0 0 0 2 15.7" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          <path d="M32 44v14M26 52l6 6 6-6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M44 43v9M40 50l4 4 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.65"/>
        </svg>
      );

    case 'security':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          <path d="M32 6L8 17v16c0 13 10 24 24 28 14-4 24-15 24-28V17L32 6z" stroke="white" strokeWidth="2.5" strokeLinejoin="round" fill="white" fillOpacity="0.1"/>
          <path d="M22 32l6 7 14-13" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      );

    case 'code':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          <rect x="6" y="10" width="52" height="44" rx="6" stroke="white" strokeWidth="2.5"/>
          <rect x="6" y="10" width="52" height="12" rx="6" fill="white" fillOpacity="0.2"/>
          <circle cx="16" cy="16" r="2.5" fill="white" fillOpacity="0.8"/>
          <circle cx="24" cy="16" r="2.5" fill="white" fillOpacity="0.5"/>
          <circle cx="32" cy="16" r="2.5" fill="white" fillOpacity="0.3"/>
          <path d="M22 34l-8 4 8 4M42 34l8 4-8 4" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          <line x1="34" y1="30" x2="30" y2="46" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
        </svg>
      );

    case 'optimization':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          {/* Sine-like curve with a marked minimum */}
          <path d="M6 44 C14 44 14 20 22 20 C30 20 30 44 38 44 C46 44 46 20 58 20"
            stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
          {/* Vertical drop to minimum */}
          <line x1="22" y1="20" x2="22" y2="52" stroke="white" strokeWidth="1.5" strokeDasharray="4 3" strokeOpacity="0.6"/>
          <circle cx="22" cy="20" r="4" fill="white" fillOpacity="0.9"/>
          {/* Arrow pointing to minimum */}
          <path d="M32 52h-24M10 48l-4 4 4 4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.6"/>
        </svg>
      );

    case 'math':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          <text x="6"  y="30" fontSize="24" fontWeight="bold" fill="white" fillOpacity="0.9">∑</text>
          <text x="36" y="28" fontSize="18" fontWeight="bold" fill="white" fillOpacity="0.7">π</text>
          <text x="8"  y="54" fontSize="18" fontWeight="bold" fill="white" fillOpacity="0.6">∞</text>
          <text x="36" y="54" fontSize="20" fontWeight="bold" fill="white" fillOpacity="0.8">∫</text>
        </svg>
      );

    case 'business':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          {/* Rocket */}
          <path d="M32 8c0 0 14 8 14 24H18C18 16 32 8 32 8z" stroke="white" strokeWidth="2.5" strokeLinejoin="round" fill="white" fillOpacity="0.15"/>
          <path d="M22 32v10l10 4 10-4V32" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
          <circle cx="32" cy="24" r="4" fill="white" fillOpacity="0.7"/>
          {/* Flame */}
          <path d="M28 42 C28 48 32 52 32 52 C32 52 36 48 36 42" stroke="white" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7"/>
        </svg>
      );

    case 'iot':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="8" fill="white" fillOpacity="0.85"/>
          {[0,72,144,216,288].map((deg,i)=>{
            const rad=deg*Math.PI/180, r1=14, r2=22;
            const x1=32+r1*Math.cos(rad), y1=32+r1*Math.sin(rad);
            const x2=32+r2*Math.cos(rad), y2=32+r2*Math.sin(rad);
            return (
              <g key={i}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="white" strokeWidth="2" strokeOpacity="0.7"/>
                <circle cx={x2} cy={y2} r="4" fill="white" fillOpacity="0.6"/>
              </g>
            );
          })}
        </svg>
      );

    case 'mobile':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          <rect x="18" y="6" width="28" height="52" rx="7" stroke="white" strokeWidth="2.5" fill="white" fillOpacity="0.1"/>
          <rect x="24" y="14" width="16" height="28" rx="3" fill="white" fillOpacity="0.25"/>
          <circle cx="32" cy="52" r="3" fill="white" fillOpacity="0.7"/>
          <line x1="26" y1="9" x2="38" y2="9" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.5"/>
        </svg>
      );

    case 'game':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          <rect x="6" y="18" width="52" height="30" rx="12" stroke="white" strokeWidth="2.5" fill="white" fillOpacity="0.1"/>
          <line x1="20" y1="33" x2="20" y2="33" stroke="white" strokeWidth="1"/>
          <line x1="16" y1="29" x2="16" y2="37" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          <line x1="12" y1="33" x2="20" y2="33" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          <circle cx="44" cy="31" r="2.5" fill="white" fillOpacity="0.7"/>
          <circle cx="50" cy="35" r="2.5" fill="white" fillOpacity="0.5"/>
          <circle cx="38" cy="35" r="2.5" fill="white" fillOpacity="0.4"/>
          <circle cx="44" cy="39" r="2.5" fill="white" fillOpacity="0.3"/>
        </svg>
      );

    case 'robot':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          <rect x="18" y="24" width="28" height="24" rx="5" stroke="white" strokeWidth="2.5" fill="white" fillOpacity="0.1"/>
          <rect x="24" y="10" width="16" height="14" rx="5" stroke="white" strokeWidth="2.5" fill="white" fillOpacity="0.1"/>
          <line x1="32" y1="10" x2="32" y2="6" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          <circle cx="32" cy="5" r="2" fill="white" fillOpacity="0.8"/>
          <circle cx="26" cy="18" r="2.5" fill="white" fillOpacity="0.7"/>
          <circle cx="38" cy="18" r="2.5" fill="white" fillOpacity="0.7"/>
          <line x1="18" y1="33" x2="10" y2="36" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          <line x1="46" y1="33" x2="54" y2="36" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          <line x1="24" y1="48" x2="24" y2="56" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          <line x1="40" y1="48" x2="40" y2="56" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          <path d="M26 36h12" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.6"/>
        </svg>
      );

    case 'people':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          <circle cx="22" cy="20" r="9" stroke="white" strokeWidth="2.5" fill="white" fillOpacity="0.15"/>
          <circle cx="42" cy="20" r="9" stroke="white" strokeWidth="2.5" fill="white" fillOpacity="0.15"/>
          <path d="M6 52c0-10 7-17 16-17" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          <path d="M58 52c0-10-7-17-16-17" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          <path d="M20 52c0-7 5-12 12-12s12 5 12 12" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
          <circle cx="32" cy="30" r="9" stroke="white" strokeWidth="2.5" fill="white" fillOpacity="0.2"/>
        </svg>
      );

    case 'research':
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          <circle cx="28" cy="28" r="16" stroke="white" strokeWidth="2.5"/>
          <line x1="40" y1="40" x2="56" y2="56" stroke="white" strokeWidth="3" strokeLinecap="round"/>
          <line x1="22" y1="28" x2="34" y2="28" stroke="white" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7"/>
          <line x1="28" y1="22" x2="28" y2="34" stroke="white" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7"/>
        </svg>
      );

    default: // book
      return (
        <svg width={s} height={s} viewBox="0 0 64 64" fill="none">
          <path d="M12 10h18a6 6 0 0 1 6 6v34a4 4 0 0 0-4-4H12V10z" fill="white" fillOpacity="0.85"/>
          <path d="M52 10H34a6 6 0 0 0-6 6v34a4 4 0 0 1 4-4h20V10z" fill="white" fillOpacity="0.6"/>
          <line x1="32" y1="16" x2="32" y2="52" stroke="white" strokeWidth="1.5" strokeOpacity="0.4"/>
          <line x1="18" y1="24" x2="28" y2="24" stroke="white" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7"/>
          <line x1="18" y1="30" x2="28" y2="30" stroke="white" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7"/>
          <line x1="18" y1="36" x2="28" y2="36" stroke="white" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.5"/>
        </svg>
      );
  }
}

/* ─── Main Component ─────────────────────────────────────────────────────── */
export default function CourseCard({ course, onOpen, onEdit, onDelete }) {
  const fileCount  = (course.materials || course.files || []).filter(f => f.type !== 'link' && f.fileType !== 'link').length;
  const linkCount  = (course.materials || course.files || []).filter(f => f.type === 'link' || f.fileType === 'link').length;
  const theme      = getCourseTheme(course);

  const formatDate = (d) => {
    if (!d) return 'Just now';
    const dt = new Date(d);
    if (isNaN(dt.getTime())) return 'Just now';
    return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <motion.div
      className="premium-course-card"
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      onClick={() => onOpen(course._id)}
      style={{ padding: 0, overflow: 'hidden' }}
    >
      {/* ── Banner ─────────────────────────────────────────────────────────── */}
      <motion.div
        whileHover={{ scale: 1.03 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        style={{
          background: theme.gradient,
          height: '130px',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Decorative blobs */}
        <div style={{
          position:'absolute', top:-20, right:-20,
          width:100, height:100, borderRadius:'50%',
          background:'rgba(255,255,255,0.08)',
        }}/>
        <div style={{
          position:'absolute', bottom:-30, left:-15,
          width:120, height:120, borderRadius:'50%',
          background:'rgba(255,255,255,0.06)',
        }}/>
        <div style={{
          position:'absolute', top:'50%', left:'50%',
          transform:'translate(-50%,-50%)',
          width:160, height:160, borderRadius:'50%',
          background:'radial-gradient(circle, rgba(255,255,255,0.07) 0%, transparent 70%)',
        }}/>

        {/* Floating illustration */}
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          style={{ position:'relative', zIndex:1, filter:'drop-shadow(0 8px 16px rgba(0,0,0,0.2))' }}
        >
          <CourseIllustration icon={theme.icon} size={56} />
        </motion.div>

        {/* Category badge */}
        <div style={{
          position:'absolute', top:12, left:14,
          background:'rgba(255,255,255,0.18)',
          backdropFilter:'blur(8px)',
          border:'1px solid rgba(255,255,255,0.25)',
          borderRadius:'8px',
          padding:'4px 10px',
          fontSize:'10px', fontWeight:800,
          color:'white', letterSpacing:'0.5px',
          textTransform:'uppercase',
        }}>
          {theme.badge}
        </div>

        {/* Quick action buttons */}
        <div
          className="course-actions-quick"
          style={{ position:'absolute', top:10, right:10 }}
          onClick={e => e.stopPropagation()}
        >
          <motion.button
            whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.9 }}
            style={{
              width:28, height:28, borderRadius:8, border:'none',
              background:'rgba(255,255,255,0.22)', backdropFilter:'blur(8px)',
              display:'flex', alignItems:'center', justifyContent:'center',
              cursor:'pointer',
            }}
            onClick={e => { e.stopPropagation(); onEdit(course); }}
          >
            <Icon name="edit" size={13} color="white" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.9 }}
            style={{
              width:28, height:28, borderRadius:8, border:'none',
              background:'rgba(255,255,255,0.22)', backdropFilter:'blur(8px)',
              display:'flex', alignItems:'center', justifyContent:'center',
              cursor:'pointer',
            }}
            onClick={e => { e.stopPropagation(); onDelete(course._id); }}
          >
            <Icon name="trash" size={13} color="white" />
          </motion.button>
        </div>
      </motion.div>

      {/* ── Card Body ────────────────────────────────────────────────────── */}
      <div style={{ padding: '20px 22px' }}>
        <div className="course-card-body">
          <h3 className="course-title" title={course.name}>{course.name}</h3>
          <p className="course-code">{course.code}</p>

          <div className="course-badges">
            <span className="course-badge">Semester {course.semester || 1}</span>
            {course.faculty?.name && (
              <span className="course-badge faculty-badge">
                <Icon name="user" size={12} /> {course.faculty.name}
              </span>
            )}
          </div>
        </div>

        <div style={{
          borderTop:'1px solid var(--border)', paddingTop:14, marginTop:16,
          display:'flex', alignItems:'center', justifyContent:'space-between',
          flexWrap:'wrap', gap:8,
        }}>
          <div style={{ display:'flex', gap:8 }}>
            <span style={{
              display:'inline-flex', alignItems:'center', gap:5,
              background:'var(--bg)', border:'1px solid var(--border)',
              borderRadius:8, padding:'4px 10px',
              fontSize:12, fontWeight:700, color:'var(--mid)',
            }}>
              <Icon name="file" size={13} color="var(--mid)" />
              {fileCount} File{fileCount !== 1 ? 's' : ''}
            </span>
            <span style={{
              display:'inline-flex', alignItems:'center', gap:5,
              background:'var(--bg)', border:'1px solid var(--border)',
              borderRadius:8, padding:'4px 10px',
              fontSize:12, fontWeight:700, color:'var(--mid)',
            }}>
              <Icon name="link" size={13} color="var(--mid)" />
              {linkCount} Link{linkCount !== 1 ? 's' : ''}
            </span>
          </div>
          <div className="course-date">
            Updated {formatDate(course.updatedAt || course.createdAt)}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
