import { Icon } from './Icons';
import { Avatar } from './UI';
import { useAuth } from '../../context/AuthContext';

const MENU = [
  { key:'courses',     label:'Courses',     icon:'courses'     },
  { key:'assignments', label:'Assignments', icon:'assignments' },
  { key:'assessment',  label:'Assessment',  icon:'assessment'  },
  { key:'timetable',   label:'Timetable',   icon:'timetable'   },
  { key:'calendar',    label:'Calendar',    icon:'calendar'    },
  { key:'results',     label:'Results',     icon:'results'     },
  { key:'reports',     label:'Reports',     icon:'reports'     },
  { key:'messages',    label:'Messages',    icon:'messages'    },
];

export default function Sidebar({ active, onNav, year, onBack, unread = 0, isOpen, onClose }) {
  const { user, logout } = useAuth();

  return (
    <div className={`sidebar nexus-sidebar ${isOpen ? 'mobile-open' : ''}`}>
      <button className="sidebar-close-btn" onClick={onClose}>×</button>
      
      {/* ── Brand ─────────────────────────────────────────────────────── */}
      <div className="nexus-brand-block">
        <div className="nexus-logo-wrap">
          <img
            src="/nexus-logo.png"
            alt="NEXUS"
            className="nexus-logo-img"
          />
        </div>
        <div className="nexus-brand-text">
          <div className="nexus-brand-name">NEXUS</div>
          <div className="nexus-brand-sub">Faculty Portal</div>
        </div>
      </div>

      {/* ── Year chip ─────────────────────────────────────────────────── */}
      <div className="nexus-year-chip">
        <span className="nexus-year-label">Managing</span>
        <span className="nexus-year-value">{year}</span>
      </div>

      {/* ── Navigation ────────────────────────────────────────────────── */}
      <div style={{ flex: 1 }}>
        {MENU.map(m => (
          <div
            key={m.key}
            className={`nav-item nexus-nav-item ${active === m.key ? 'active' : ''}`}
            onClick={() => onNav(m.key)}
          >
            <Icon name={m.icon} size={17} />
            <span>{m.label}</span>
            {m.key === 'messages' && unread > 0 && (
              <span className="nav-badge">{unread}</span>
            )}
          </div>
        ))}
      </div>

      {/* ── Footer ────────────────────────────────────────────────────── */}
      <div className="nexus-footer">
        <div className="nexus-user-row">
          <Avatar name={user?.name} size={32} />
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div className="nexus-user-name">{user?.name}</div>
            <div className="nexus-user-role">{user?.role}</div>
          </div>
        </div>
        <div className="nav-item nexus-nav-item" onClick={onBack} style={{ color: 'var(--mid)' }}>
          <Icon name="back" size={16} />
          <span style={{ fontSize: 13 }}>Change Year</span>
        </div>
        <div className="nav-item nexus-nav-item" onClick={logout} style={{ color: 'var(--error)' }}>
          <Icon name="logout" size={16} color="var(--error)" />
          <span style={{ fontSize: 13 }}>Logout</span>
        </div>
      </div>
    </div>
  );
}
