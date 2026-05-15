import React, { useState, useEffect } from 'react';
import { Btn, Card, Spinner } from '../layout/UI';
import { timetableAPI } from '../../services/api';
import toast from 'react-hot-toast';
import EditTimetableModal from '../timetable/EditTimetableModal';
import TimetableUploadModal from '../timetable/TimetableUploadModal';

export default function TimetableModule({ year }) {
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  const days  = ['Monday','Tuesday','Wednesday','Thursday','Friday'];
  
  // Responsive listener
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Default static colors for known subjects
  const staticColors = {
    BDA:{bg:'#E0F2FE',c:'#0284c7'},ML:{bg:'#EDE9FE',c:'#7c3aed'},
    CC:{bg:'#DCFCE7',c:'#16a34a'},LAB:{bg:'#FFF7ED',c:'#ea580c'},
    LUNCH:{bg:'#F1F5F9',c:'#64748b'},FREE:{bg:'white',c:'#CBD5E1'},
  };

  const [dynamicColors, setDynamicColors] = useState({ ...staticColors });

  const yearNum = {'Batch 2029':1,'Batch 2028':2,'Batch 2027':3,'Batch 2026':4,'I Year':1,'II Year':2,'III Year':3,'IV Year':4}[year]||Number(year)||1;
  const STORAGE_KEY = `timetable_${yearNum}`;

  useEffect(() => {
    loadTimetable();
  }, [year]);

  const loadTimetable = async () => {
    // 1. First load from localStorage immediately
    const localData = localStorage.getItem(STORAGE_KEY);
    if (localData) {
      try {
        const parsed = JSON.parse(localData);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSchedule(parsed);
          updateDynamicColors(parsed);
        }
      } catch(e) {}
    }

    // 2. Try fetching from backend
    try {
      setLoading(!localData); // Only show spinner if no local data
      const { data } = await timetableAPI.get({ year: yearNum });
      const raw = data;
      const timetable = raw?.timetable || raw?.data?.timetable || raw?.data || raw;
      const rows = timetable?.schedule || [];
      const newSchedule = Array.isArray(rows) ? rows : [];
      
      // If backend has data, replace local state
      if (newSchedule.length > 0) {
        setSchedule(newSchedule);
        updateDynamicColors(newSchedule);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newSchedule));
      }
    } catch (e) {
      console.error('Failed to load timetable from backend, using local storage fallback');
    } finally {
      setLoading(false);
    }
  };

  const updateDynamicColors = (sched) => {
    const newColors = { ...staticColors };
    const colorPalette = [
      { bg: '#FEF08A', c: '#ca8a04' }, // Yellow
      { bg: '#FCE7F3', c: '#db2777' }, // Pink
      { bg: '#CCFBF1', c: '#0d9488' }, // Teal
      { bg: '#E0E7FF', c: '#4f46e5' }, // Indigo
      { bg: '#FFEDD5', c: '#c2410c' }  // Orange
    ];
    let colorIndex = 0;

    sched.forEach(row => {
      days.forEach(day => {
        const sub = row[day];
        if (sub && sub !== '-' && !newColors[sub]) {
          newColors[sub] = colorPalette[colorIndex % colorPalette.length];
          colorIndex++;
        }
      });
    });
    setDynamicColors(newColors);
  };

  const handleSuccess = async (updatedRows) => {
    setIsEditModalOpen(false);
    setIsUploadModalOpen(false);
    
    // Immediate UI update from modal's parsed rows
    if (Array.isArray(updatedRows) && updatedRows.length > 0) {
      setSchedule(updatedRows);
      updateDynamicColors(updatedRows);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRows));
    }
    
    // Then quietly sync with backend in background
    loadTimetable();
  };

  if (loading) return <Spinner center />;

  const safeSchedule = Array.isArray(schedule) && schedule.length > 0 ? schedule : [];

  return (
    <div className="fade-in premium-page">
      <div className="premium-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 className="premium-page-title" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--dark)' }}>Timetable</h2>
          <p className="premium-page-subtitle" style={{ fontSize: '14px', color: 'var(--mid)', marginTop: '4px' }}>Weekly class schedule · {year}</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Btn variant="secondary" icon="upload" onClick={() => setIsUploadModalOpen(true)}>Upload Excel</Btn>
          <Btn icon="edit" onClick={() => setIsEditModalOpen(true)}>Edit Schedule</Btn>
        </div>
      </div>
      
      <div className="timetable-scroll-wrapper">
        <Card style={{padding: isMobile ? 12 : 20, borderRadius: '16px', minWidth: isMobile ? 720 : 'auto'}}>
          {safeSchedule.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div style={{ fontSize: '48px', color: 'var(--mid)', opacity: 0.5, marginBottom: '16px' }}>📅</div>
              <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--dark)' }}>No Timetable Available</h3>
              <p style={{ color: 'var(--mid)', fontSize: '14px', marginTop: '8px' }}>Please edit the schedule or upload an Excel sheet to set up the timetable.</p>
            </div>
          ) : (
            <div style={{display:'grid',gridTemplateColumns:`110px repeat(${days.length},1fr)`,gap:6}}>
              <div className="tt-cell" style={{fontSize:12,fontWeight:800,color:'var(--mid)', textTransform: 'uppercase', letterSpacing: '0.5px'}}>Time</div>
              {days.map(d=><div key={d} className="tt-cell" style={{background:'var(--pastel)',color:'var(--dark)',fontSize:13,fontWeight:800,borderRadius:10}}>{isMobile ? d.substring(0,3) : d}</div>)}
              {safeSchedule.map((s, idx) => {
                const rowTime = s.time || s.Time || `Slot ${idx + 1}`;
                return (
                <React.Fragment key={rowTime + idx}>
                  <div className="tt-cell" style={{fontSize:11,color:'var(--mid)',background:'var(--bg)',fontWeight:600, borderRadius:8}}>{rowTime}</div>
                  {days.map(d => {
                    const sub = s[d] || s[d.toLowerCase()] || '-';
                    const cl = dynamicColors[sub] || dynamicColors.FREE;
                    const isFree = sub === '-';
                    return (
                      <div key={`${rowTime}-${d}`} className="tt-cell" style={{background: isFree ? 'var(--bg)' : cl.bg, color: isFree ? 'var(--mid)' : cl.c, borderRadius:10, fontSize: isFree ? 11 : 13, fontWeight: 700, transition: 'all 0.2s', border: isFree ? '1px dashed var(--border)' : 'none'}}>
                        {isFree ? '—' : sub}
                      </div>
                    );
                  })}
                </React.Fragment>
              )})}
            </div>
          )}
        </Card>
      </div>
      
      {safeSchedule.length > 0 && (
        <div style={{display:'flex',gap:12,marginTop:20,flexWrap:'wrap'}}>
          {Object.entries(dynamicColors).filter(([k]) => k !== 'FREE').map(([k,v])=>(
            <div key={k} style={{display:'flex',alignItems:'center',gap:8,padding:'6px 14px',background:v.bg,borderRadius:20,fontSize:12,fontWeight:700,color:v.c, boxShadow: '0 2px 4px rgba(0,0,0,0.02)'}}>
              <span style={{width:8,height:8,borderRadius:'50%',background:v.c,display:'inline-block'}}/>{k}
            </div>
          ))}
        </div>
      )}

      {isEditModalOpen && (
        <EditTimetableModal 
          onClose={() => setIsEditModalOpen(false)}
          onSuccess={handleSuccess}
          year={yearNum}
          initialSchedule={safeSchedule}
        />
      )}

      {isUploadModalOpen && (
        <TimetableUploadModal 
          onClose={() => setIsUploadModalOpen(false)}
          onSuccess={handleSuccess}
          year={yearNum}
        />
      )}
    </div>
  );
}
