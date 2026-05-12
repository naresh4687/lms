import { useState } from 'react';
import { Avatar } from '../layout/UI';
import { Icon } from '../layout/Icons';
import { useAuth } from '../../context/AuthContext';
import ProfileModal from '../layout/ProfileModal';

/* ─── Premium Stat Cards (inline, dashboard-local) ─────────────── */
const STATS = [
  {
    label: 'Total Students',
    value: '240',
    sub: 'Across all batches',
    icon: 'user',
    accent: '#3b82f6',
    glow: 'rgba(59,130,246,0.22)',
    bg: 'linear-gradient(135deg,rgba(239,246,255,0.95) 0%,rgba(219,234,254,0.9) 100%)',
    iconBg: 'linear-gradient(135deg,#3b82f6,#2563eb)',
    border: 'rgba(147,197,253,0.5)',
    trend: '+4 this month',
    trendUp: true,
  },
  {
    label: 'Active Courses',
    value: '12',
    sub: 'Current semester',
    icon: 'courses',
    accent: '#8b5cf6',
    glow: 'rgba(139,92,246,0.22)',
    bg: 'linear-gradient(135deg,rgba(245,243,255,0.95) 0%,rgba(237,233,254,0.9) 100%)',
    iconBg: 'linear-gradient(135deg,#8b5cf6,#7c3aed)',
    border: 'rgba(196,181,253,0.5)',
    trend: '3 starting soon',
    trendUp: true,
  },
  {
    label: 'Pending Reviews',
    value: '8',
    sub: 'Assignments awaiting',
    icon: 'assignments',
    accent: '#f59e0b',
    glow: 'rgba(245,158,11,0.22)',
    bg: 'linear-gradient(135deg,rgba(255,251,235,0.95) 0%,rgba(254,243,199,0.9) 100%)',
    iconBg: 'linear-gradient(135deg,#f59e0b,#d97706)',
    border: 'rgba(253,211,77,0.5)',
    trend: 'Due this week',
    trendUp: false,
  },
  {
    label: 'Upcoming Tests',
    value: '3',
    sub: 'Scheduled this week',
    icon: 'assessment',
    accent: '#10b981',
    glow: 'rgba(16,185,129,0.22)',
    bg: 'linear-gradient(135deg,rgba(236,253,245,0.95) 0%,rgba(209,250,229,0.9) 100%)',
    iconBg: 'linear-gradient(135deg,#10b981,#059669)',
    border: 'rgba(110,231,183,0.5)',
    trend: 'Next: Tomorrow',
    trendUp: true,
  },
];

function PremiumStatCard({ stat }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: stat.bg,
        border: `1.5px solid ${hovered ? stat.accent + '55' : stat.border}`,
        borderRadius: 20,
        padding: '22px 24px',
        position: 'relative',
        overflow: 'hidden',
        cursor: 'default',
        transition: 'transform 0.35s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.35s ease, border-color 0.25s ease',
        transform: hovered ? 'translateY(-5px) scale(1.012)' : 'translateY(0) scale(1)',
        boxShadow: hovered
          ? `0 20px 48px -12px ${stat.glow}, 0 4px 16px -4px rgba(0,0,0,0.05), inset 0 1px 0 rgba(255,255,255,0.8)`
          : `0 4px 20px -6px ${stat.glow}, 0 1px 4px rgba(0,0,0,0.03), inset 0 1px 0 rgba(255,255,255,0.7)`,
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      }}
    >
      {/* Background orb */}
      <div style={{
        position: 'absolute', top: -20, right: -20, width: 110, height: 110,
        borderRadius: '50%', background: stat.accent + '18', pointerEvents: 'none',
        transition: 'transform 0.4s ease',
        transform: hovered ? 'scale(1.2)' : 'scale(1)',
      }} />

      {/* Top row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16, position: 'relative', zIndex: 1 }}>
        <div>
          <div style={{
            fontSize: 11, fontWeight: 700, color: stat.accent,
            textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8,
            opacity: 0.85,
          }}>
            {stat.label}
          </div>
          <div style={{
            fontSize: 36, fontWeight: 900, fontFamily: 'Nunito, sans-serif',
            color: '#0f172a', lineHeight: 1, letterSpacing: '-1px',
          }}>
            {stat.value}
          </div>
        </div>

        {/* Glowing icon container */}
        <div style={{
          width: 46, height: 46, borderRadius: 14,
          background: stat.iconBg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: `0 8px 20px -4px ${stat.glow}, 0 2px 8px rgba(0,0,0,0.08)`,
          transition: 'transform 0.35s cubic-bezier(0.34,1.56,0.64,1)',
          transform: hovered ? 'scale(1.12) rotate(-6deg)' : 'scale(1) rotate(0deg)',
          flexShrink: 0,
        }}>
          <Icon name={stat.icon} size={20} color="white" />
        </div>
      </div>

      {/* Bottom row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', zIndex: 1 }}>
        <div style={{ fontSize: 12, color: '#64748b', fontWeight: 500 }}>{stat.sub}</div>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 4,
          background: stat.trendUp ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
          border: `1px solid ${stat.trendUp ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)'}`,
          borderRadius: 20, padding: '2px 9px',
        }}>
          <span style={{ fontSize: 9, fontWeight: 800, color: stat.trendUp ? '#059669' : '#d97706' }}>
            {stat.trendUp ? '↑' : '→'}
          </span>
          <span style={{ fontSize: 10, fontWeight: 600, color: stat.trendUp ? '#059669' : '#d97706' }}>
            {stat.trend}
          </span>
        </div>
      </div>

      {/* Shimmer */}
      <div style={{
        position: 'absolute', top: 0, left: hovered ? '200%' : '-60%',
        width: '50%', height: '100%', pointerEvents: 'none',
        background: 'linear-gradient(105deg,transparent,rgba(255,255,255,0.5),transparent)',
        transform: 'skewX(-18deg)',
        transition: hovered ? 'left 0.65s ease' : 'none',
      }} />
    </div>
  );
}

/* ─── Batch card data ───────────────────────────────────────────── */
const BATCHES = [
  {
    label: 'Batch 2026',
    status: 'Final Year',
    semester: 'VIII Semester',
    subtitle: 'AI & DS Department',
    students: 61,
    badge: 'Placement Year',
    badgeColor: '#f59e0b',
    badgeBg: 'rgba(255,251,235,0.9)',
    icon: '🎓',
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 50%, #b45309 100%)',
    glowColor: 'rgba(245,158,11,0.35)',
    cardBg: 'linear-gradient(145deg,rgba(255,251,235,0.92) 0%,rgba(254,243,199,0.88) 60%,rgba(253,230,138,0.85) 100%)',
    borderColor: '#f59e0b',
    accentColor: '#d97706',
    orbColor: 'rgba(245,158,11,0.14)',
  },
  {
    label: 'Batch 2027',
    status: 'III Year',
    semester: 'VI Semester',
    subtitle: 'AI & DS Department',
    students: 59,
    badge: 'Pre final year',
    badgeColor: '#059669',
    badgeBg: 'rgba(236,253,245,0.9)',
    icon: '🔬',
    gradient: 'linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%)',
    glowColor: 'rgba(16,185,129,0.3)',
    cardBg: 'linear-gradient(145deg,rgba(236,253,245,0.92) 0%,rgba(209,250,229,0.88) 60%,rgba(167,243,208,0.85) 100%)',
    borderColor: '#10b981',
    accentColor: '#059669',
    orbColor: 'rgba(16,185,129,0.12)',
  },
  {
    label: 'Batch 2028',
    status: 'II Year',
    semester: 'IV Semester',
    subtitle: 'AI & DS Department',
    students: 121,
    badge: 'Active Batch',
    badgeColor: '#7c3aed',
    badgeBg: 'rgba(245,243,255,0.9)',
    icon: '💻',
    gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 50%, #6d28d9 100%)',
    glowColor: 'rgba(139,92,246,0.3)',
    cardBg: 'linear-gradient(145deg,rgba(245,243,255,0.92) 0%,rgba(237,233,254,0.88) 60%,rgba(221,214,254,0.85) 100%)',
    borderColor: '#8b5cf6',
    accentColor: '#7c3aed',
    orbColor: 'rgba(139,92,246,0.12)',
  },
  {
    label: 'Batch 2029',
    status: 'I Year',
    semester: 'II Semester',
    subtitle: 'AI & DS Department',
    students: 124,
    badge: 'Active Batch',
    badgeColor: '#0284c7',
    badgeBg: 'rgba(224,242,254,0.9)',
    icon: '🌱',
    gradient: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 50%, #0369a1 100%)',
    glowColor: 'rgba(56,189,248,0.3)',
    cardBg: 'linear-gradient(145deg,rgba(224,242,254,0.92) 0%,rgba(186,230,253,0.88) 60%,rgba(125,211,252,0.85) 100%)',
    borderColor: '#38bdf8',
    accentColor: '#0284c7',
    orbColor: 'rgba(56,189,248,0.12)',
  },
];

/* ─── Main Component ─────────────────────────────────────────────── */
export default function YearSelect({ onSelect }) {
  const { user, logout } = useAuth();
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [hoveredBatch, setHoveredBatch] = useState(null);

  return (
    <div className="batch-select-page">

      {/* ── Layered ambient orbs ── */}
      <div className="batch-orb batch-orb-1" />
      <div className="batch-orb batch-orb-2" />
      <div className="batch-orb batch-orb-3" />
      <div className="batch-orb batch-orb-4" />
      {/* Vignette overlay */}
      <div className="batch-vignette" />

      <div className="fade-in" style={{ position: 'relative', zIndex: 1, maxWidth: 1400, margin: '0 auto' }}>

        {/* ── HEADER ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 44, flexWrap: 'wrap', gap: 16 }}>

          {/* Left: Dept badge + welcome */}
          <div style={{ flex: '1', minWidth: '220px' }}>
            {/* Department badge */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              background: 'rgba(255,255,255,0.65)',
              backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
              border: '1px solid rgba(147,197,253,0.5)',
              borderRadius: 24, padding: '5px 16px', marginBottom: 14,
              boxShadow: '0 2px 12px rgba(59,130,246,0.08)',
            }}>
              <span style={{
                width: 7, height: 7, borderRadius: '50%', background: '#38bdf8',
                display: 'inline-block',
                boxShadow: '0 0 0 3px rgba(56,189,248,0.2), 0 0 8px rgba(56,189,248,0.4)',
              }} />
              <span style={{ fontSize: 11, fontWeight: 700, color: '#0369a1', letterSpacing: 0.8, textTransform: 'uppercase' }}>
                AI &amp; Data Science Department
              </span>
            </div>

            {/* Gradient welcome heading */}
            <h1 className="dashboard-welcome-heading">
              Welcome back, {user?.name?.split(' ')[0] || user?.name} 👋
            </h1>

            <p style={{ color: '#64748b', fontSize: 'clamp(13px,2vw,14.5px)', fontWeight: 500, marginTop: 2, maxWidth: 480 }}>
              Select an academic batch to manage courses, assessments &amp; students
            </p>
          </div>

          {/* Right: actions */}
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <div
              className="notification-badge"
              style={{
                background: 'rgba(255,255,255,0.72)',
                backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
                borderRadius: 12, padding: '9px 18px',
                border: '1px solid rgba(226,232,240,0.8)',
                display: 'flex', gap: 8, alignItems: 'center', cursor: 'pointer',
                transition: 'all 0.25s', minWidth: 'fit-content',
                boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
              }}
            >
              <Icon name="bell" size={16} color="#64748b" />
              <span style={{ fontSize: 13, color: '#64748b', fontWeight: 600 }}>Notifications</span>
              {/* Unread dot */}
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#f43f5e', display: 'inline-block', boxShadow: '0 0 0 2px rgba(244,63,94,0.2)' }} />
            </div>

            <div
              onClick={() => setShowProfileModal(true)}
              className="profile-avatar-btn"
              title="Profile Settings"
              style={{ cursor: 'pointer' }}
            >
              <Avatar name={user?.name} size={42} />
            </div>

            <button
              onClick={logout}
              style={{
                background: 'rgba(255,241,242,0.85)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(251,113,133,0.25)',
                borderRadius: 12, padding: '9px 18px',
                color: '#f43f5e', fontWeight: 700, cursor: 'pointer',
                fontSize: 13, whiteSpace: 'nowrap',
                transition: 'all 0.2s',
              }}
            >
              Logout
            </button>
          </div>
        </div>

        {/* ── PREMIUM STAT CARDS ── */}
        <div className="stats-grid" style={{ marginBottom: 52 }}>
          {STATS.map((s) => <PremiumStatCard key={s.label} stat={s} />)}
        </div>

        {/* ── SECTION HEADING ── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', marginBottom: 4, letterSpacing: '-0.3px' }}>
              Select Academic Batch
            </h2>
            <p style={{ fontSize: 13, color: '#64748b', fontWeight: 500 }}>4 active batches · AI &amp; Data Science Program</p>
          </div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)',
            border: '1px solid rgba(226,232,240,0.8)',
            borderRadius: 12, padding: '7px 16px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
          }}>
            <span style={{
              width: 8, height: 8, borderRadius: '50%', background: '#4ade80',
              display: 'inline-block',
              boxShadow: '0 0 0 3px rgba(74,222,128,0.2), 0 0 8px rgba(74,222,128,0.3)',
            }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>2025–26 Academic Year</span>
          </div>
        </div>

        {/* ── BATCH CARDS ── */}
        <div className="batch-grid">
          {BATCHES.map((b) => (
            <div
              key={b.label}
              className="batch-card"
              onClick={() => onSelect(b.label)}
              onMouseEnter={() => setHoveredBatch(b.label)}
              onMouseLeave={() => setHoveredBatch(null)}
              style={{
                background: b.cardBg,
                border: `1.5px solid ${hoveredBatch === b.label ? b.borderColor + 'aa' : 'rgba(255,255,255,0.7)'}`,
                boxShadow: hoveredBatch === b.label
                  ? `0 24px 56px -14px ${b.glowColor}, 0 6px 20px -4px rgba(0,0,0,0.07), inset 0 1px 0 rgba(255,255,255,0.65)`
                  : `0 4px 24px -8px ${b.orbColor}, 0 1px 6px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.65)`,
                transform: hoveredBatch === b.label ? 'translateY(-7px) scale(1.018)' : 'translateY(0) scale(1)',
              }}
            >
              {/* Inner orb decorations */}
              <div style={{
                position: 'absolute', top: -28, right: -28, width: 130, height: 130,
                borderRadius: '50%', background: b.orbColor, pointerEvents: 'none',
                transition: 'transform 0.4s ease',
                transform: hoveredBatch === b.label ? 'scale(1.25)' : 'scale(1)',
              }} />
              <div style={{
                position: 'absolute', bottom: -20, left: -20, width: 90, height: 90,
                borderRadius: '50%', background: b.orbColor, pointerEvents: 'none',
              }} />

              {/* Top row: status pill + badge */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22, position: 'relative', zIndex: 1 }}>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  background: 'rgba(255,255,255,0.78)', backdropFilter: 'blur(6px)',
                  borderRadius: 20, padding: '4px 12px', border: '1px solid rgba(255,255,255,0.6)',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: b.accentColor, display: 'inline-block', boxShadow: `0 0 0 2px ${b.accentColor}30` }} />
                  <span style={{ fontSize: 11, fontWeight: 700, color: b.accentColor, letterSpacing: 0.4 }}>{b.status}</span>
                </div>
                <div style={{
                  background: b.badgeBg, backdropFilter: 'blur(4px)',
                  border: `1px solid ${b.badgeColor}35`, borderRadius: 20, padding: '3px 10px',
                }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: b.badgeColor, letterSpacing: 0.4, textTransform: 'uppercase' }}>{b.badge}</span>
                </div>
              </div>

              {/* Icon */}
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{
                  width: 62, height: 62, borderRadius: 20,
                  background: 'linear-gradient(135deg,rgba(255,255,255,0.92),rgba(255,255,255,0.62))',
                  backdropFilter: 'blur(10px)',
                  border: '1.5px solid rgba(255,255,255,0.75)',
                  boxShadow: `0 10px 28px -8px ${b.glowColor}, 0 2px 8px rgba(0,0,0,0.04)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 28, marginBottom: 20,
                  transition: 'transform 0.35s cubic-bezier(0.34,1.56,0.64,1)',
                  transform: hoveredBatch === b.label ? 'scale(1.12) rotate(-5deg)' : 'scale(1) rotate(0deg)',
                }}>
                  {b.icon}
                </div>

                {/* Text hierarchy */}
                <div style={{ fontSize: 10.5, fontWeight: 700, color: b.accentColor, textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 5 }}>
                  {b.subtitle}
                </div>
                <div style={{ fontFamily: 'Nunito, sans-serif', fontSize: 29, fontWeight: 900, color: '#0f172a', marginBottom: 3, lineHeight: 1.05, letterSpacing: '-0.5px' }}>
                  {b.label}
                </div>
                <div style={{ fontSize: 13, color: '#64748b', fontWeight: 600, marginBottom: 22, letterSpacing: 0.1 }}>
                  {b.semester}
                </div>

                {/* Divider */}
                <div style={{ height: 1, background: `linear-gradient(90deg,${b.borderColor}45,transparent 80%)`, marginBottom: 18 }} />

                {/* Footer */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                    background: 'rgba(255,255,255,0.82)', backdropFilter: 'blur(6px)',
                    borderRadius: 20, padding: '6px 14px',
                    border: '1px solid rgba(255,255,255,0.65)',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.04)',
                  }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={b.accentColor} strokeWidth="2.5">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                    <span style={{ fontSize: 12, fontWeight: 700, color: b.accentColor }}>{b.students} Students</span>
                  </div>

                  <div style={{
                    width: 36, height: 36, borderRadius: 12,
                    background: b.gradient,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: `0 8px 20px -6px ${b.glowColor}`,
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    transform: hoveredBatch === b.label ? 'translateX(4px) scale(1.05)' : 'translateX(0) scale(1)',
                  }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Shimmer sweep */}
              <div className="batch-card-shimmer" />
            </div>
          ))}
        </div>
      </div>

      {showProfileModal && <ProfileModal onClose={() => setShowProfileModal(false)} />}
    </div>
  );
}
