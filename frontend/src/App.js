import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import LoginPage   from './components/auth/LoginPage';
import YearSelect  from './components/auth/YearSelect';
import Sidebar     from './components/layout/Sidebar';
import CoursesModule    from './components/modules/CoursesModule';
import AssignmentsModule from './components/modules/AssignmentsModule';
import AssessmentModule  from './components/modules/AssessmentModule';
import TimetableModule   from './components/modules/TimetableModule';
import CalendarModule    from './components/modules/CalendarModule';
import ResultsModule     from './components/modules/ResultsModule';
import ReportsModule     from './components/modules/ReportsModule';
import MessagesModule    from './components/modules/MessagesModule';

const MODULE_LABELS = {
  courses: 'Courses', assignments: 'Assignments', assessment: 'Assessment',
  timetable: 'Timetable', calendar: 'Calendar', results: 'Results',
  reports: 'Reports', messages: 'Messages',
};

function Shell() {
  const { user, loading } = useAuth();
  const [year,        setYear]        = useState(null);
  const [module,      setModule]      = useState('courses');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)' }}>
      <div className="spinner"/>
    </div>
  );

  if (!user)  return <LoginPage />;
  if (!year)  return <YearSelect onSelect={y => { setYear(y); setModule('courses'); }} />;

  const MODULE_MAP = {
    courses:     <CoursesModule     year={year} />,
    assignments: <AssignmentsModule year={year} />,
    assessment:  <AssessmentModule  year={year} />,
    timetable:   <TimetableModule   year={year} />,
    calendar:    <CalendarModule    year={year} />,
    results:     <ResultsModule     year={year} />,
    reports:     <ReportsModule     year={year} />,
    messages:    <MessagesModule />,
  };

  const handleNav = (key) => {
    setModule(key);
    setSidebarOpen(false);
  };

  return (
    <div className="app-shell">
      {/* Overlay backdrop — closes sidebar on tap */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay active"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar
        active={module}
        onNav={handleNav}
        year={year}
        onBack={() => setYear(null)}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-area">
        {/* Mobile topbar with hamburger */}
        <div className="mobile-topbar">
          <button
            className="hamburger-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <span />
          </button>
          <span className="mobile-topbar-title">
            {MODULE_LABELS[module] || 'EduLMS'}
          </span>
        </div>

        <div className="page-body">
          <div className="page-inner fade-in" key={module}>
            {MODULE_MAP[module] || <CoursesModule year={year} />}
          </div>
        </div>
      </div>
    </div>
  );
}


export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Shell />
        <Toaster
          position="top-center"
          toastOptions={{
            style: { fontFamily:'DM Sans,sans-serif', fontSize:13.5, borderRadius:12, boxShadow:'0 4px 20px rgba(0,0,0,0.12)', maxWidth: '90vw' },
            success: { iconTheme: { primary:'#4ADE80', secondary:'white' } },
            error:   { iconTheme: { primary:'#FB7185', secondary:'white' } },
          }}
        />
      </SocketProvider>
    </AuthProvider>
  );
}

