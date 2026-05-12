import { Icon } from './Icons';
import { initials } from '../../utils/helpers';

export const Btn = ({ children, onClick, variant='primary', size='md', icon, disabled, type='button', style={} }) => (
  <button type={type} onClick={onClick} disabled={disabled} className={`btn btn-${variant} btn-${size}`} style={style}>
    {icon && <Icon name={icon} size={14}/>}{children}
  </button>
);

export const Avatar = ({ name, size=36 }) => (
  <div className="avatar" style={{ width:size, height:size, fontSize:size*.35 }}>{initials(name)}</div>
);

export const Card = ({ children, style={}, className='', onClick }) => (
  <div className={`card ${className}`} style={style} onClick={onClick}>{children}</div>
);

export const Modal = ({ title, children, onClose, wide=false }) => (
  <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
    <div className="modal-box" style={wide?{width:680}:{}}>
      <div className="modal-header">
        <h3 className="modal-title">{title}</h3>
        <button className="modal-close" onClick={onClose}><Icon name="x" size={16}/></button>
      </div>
      {children}
    </div>
  </div>
);

export const Spinner = ({ center=false }) => (
  <div style={center?{display:'flex',justifyContent:'center',padding:40}:{}}>
    <div className="spinner"/>
  </div>
);

export const Tag = ({ label, variant='gray' }) => <span className={`tag tag-${variant}`}>{label}</span>;

export const StatCard = ({ label, value, icon, color, sub }) => (
  <Card style={{padding:'18px 20px'}} className="stat-card">
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
      <div>
        <div style={{fontSize:12,color:'var(--mid)',fontWeight:500,marginBottom:6}}>{label}</div>
        <div style={{fontSize:28,fontWeight:800,fontFamily:'Nunito',color:'var(--dark)'}}>{value}</div>
        {sub && <div style={{fontSize:11,color:'var(--light)',marginTop:4}}>{sub}</div>}
      </div>
      <div className="icon-container" style={{background:color+'22',borderRadius:12,padding:10}}><Icon name={icon} size={20} color={color}/></div>
    </div>
  </Card>
);

export const ProgressBar = ({ value, max, color }) => {
  const pct = max ? Math.round((value/max)*100) : 0;
  const c = color || (pct>=75?'#16a34a':pct>=50?'#d97706':'#e11d48');
  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
        <span style={{fontSize:12,color:'var(--mid)'}}>{value}/{max}</span>
        <span style={{fontSize:12,fontWeight:600,color:c}}>{pct}%</span>
      </div>
      <div className="progress-wrap"><div className="progress-fill" style={{width:`${pct}%`,background:`linear-gradient(90deg,${c},${c}99)`}}/></div>
    </div>
  );
};

export const EmptyState = ({ icon='folder', title, desc, action }) => (
  <div className="empty-state">
    <div style={{fontSize:48,marginBottom:12}}>
      {{folder:'📁',assignments:'📝',assessment:'📋',results:'📊',messages:'💬',reports:'📄'}[icon]||'📁'}
    </div>
    <h3>{title}</h3>
    <p>{desc}</p>
    {action}
  </div>
);
