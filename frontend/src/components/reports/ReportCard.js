import React, { useRef, useState } from 'react';
import { fmtDate } from '../../utils/helpers';
import { grade } from '../../utils/helpers';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import toast from 'react-hot-toast';

export default function ReportCard({ report, onDelete, onUpload, onView }) {
  const fileInputRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) { onUpload(report._id, file); e.target.value = ''; }
  };

  const marks = report.marks || [];
  const totalStudents = marks.length;
  let sum = 0, passed = 0, max = 0;
  marks.forEach(m => {
    if (m.marks > max) max = m.marks;
    sum += m.marks;
    if ((m.marks / report.maxMarks) >= 0.5) passed++;
  });
  const avgMarks = totalStudents ? (sum / totalStudents).toFixed(1) : '—';
  const passPct  = totalStudents ? ((passed / totalStudents) * 100).toFixed(1) : '—';

  /* ── exam-type color tokens ── */
  const typeColor = {
    'CAT 1':      { badge: '#EFF6FF', text: '#3B82F6', accent: '#3B82F6' },
    'CAT 2':      { badge: '#F3E8FF', text: '#8B5CF6', accent: '#8B5CF6' },
    'Semester':   { badge: '#DCFCE7', text: '#22C55E', accent: '#22C55E' },
    'Model Exam': { badge: '#FFF7ED', text: '#F97316', accent: '#F97316' },
  }[report.examType] || { badge: '#E0F2FE', text: '#0284C7', accent: '#38BDF8' };

  /* ── PDF download ── */
  const downloadPDF = (e) => {
    e.stopPropagation();
    if (!totalStudents) { toast.error('No marks available to download'); return; }
    const doc = new jsPDF();
    doc.setFontSize(18); doc.setTextColor(51, 65, 85);
    doc.text('NEXUS Department of Excellence', 14, 20);
    doc.setFontSize(14); doc.text(`Report: ${report.title}`, 14, 30);
    doc.setFontSize(10); doc.setTextColor(100, 116, 139);
    doc.text(`Course: ${report.courseName}`, 14, 40);
    doc.text(`Exam Type: ${report.examType}`, 14, 46);
    doc.text(`Academic Year: ${report.academicYear} | Semester: ${report.semester}`, 14, 52);
    doc.text(`Date: ${fmtDate(report.examDate)} | Max Marks: ${report.maxMarks}`, 14, 58);
    doc.text(`Students: ${totalStudents} | Highest: ${max} | Avg: ${avgMarks} | Pass %: ${passPct}%`, 14, 68);
    const cols = ['Reg No', 'Student Name', 'Marks', 'Percentage', 'Grade', 'Remarks'];
    const rows = marks.map(m => {
      const pct = Math.round((m.marks / report.maxMarks) * 100);
      return [m.regNo, m.studentName, `${m.marks}/${report.maxMarks}`, `${pct}%`, grade(pct), m.remarks || '-'];
    });
    autoTable(doc, { head:[cols], body:rows, startY:75, theme:'grid',
      styles:{fontSize:9,cellPadding:3}, headStyles:{fillColor:[125,211,252],textColor:255},
      alternateRowStyles:{fillColor:[248,250,252]} });
    doc.save(`Report_${report.title.replace(/\s+/g,'_')}.pdf`);
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: 'white',
        borderRadius: '20px',
        border: '1px solid #E2E8F0',
        boxShadow: hovered
          ? '0 20px 60px -12px rgba(59,130,246,0.18), 0 8px 24px rgba(0,0,0,0.06)'
          : '0 4px 20px -4px rgba(15,23,42,0.07)',
        transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
        transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* ── decorative gradient blob top-right ── */}
      <div style={{
        position: 'absolute', top: 0, right: 0,
        width: '200px', height: '180px',
        background: `radial-gradient(circle at top right, ${typeColor.accent}22 0%, transparent 70%)`,
        pointerEvents: 'none',
      }}/>

      {/* ══════════ HEADER SECTION ══════════ */}
      <div style={{ padding: '16px 16px 12px' }}>

        {/* Row 1: badges + icon button */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {/* exam-type badge */}
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '5px',
              padding: '5px 10px', borderRadius: '8px',
              background: typeColor.badge, color: typeColor.text,
              fontSize: '11px', fontWeight: 800, letterSpacing: '0.3px',
            }}>
              {/* file icon */}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              {report.examType}
            </span>
            {/* max marks badge */}
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '5px',
              padding: '5px 10px', borderRadius: '8px',
              background: '#F8FAFC', color: '#64748B',
              fontSize: '11px', fontWeight: 800, letterSpacing: '0.3px',
              border: '1px solid #E2E8F0',
            }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
              MAX: {report.maxMarks}
            </span>
          </div>

          {/* Analytics icon box */}
          <div style={{ display: 'flex', gap: '6px' }}>
            <input type="file"
              accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
              ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileChange}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              title="Upload Marks"
              style={{
                width: '34px', height: '34px', borderRadius: '8px',
                background: '#F1F5F9', border: '1px solid #E2E8F0',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: '#64748B', transition: 'all 0.2s',
              }}
              onMouseOver={e => { e.currentTarget.style.background='#E0F2FE'; e.currentTarget.style.color='#0284C7'; }}
              onMouseOut={e => { e.currentTarget.style.background='#F1F5F9'; e.currentTarget.style.color='#64748B'; }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            </button>
            <button
              onClick={() => onDelete(report._id)}
              title="Delete Report"
              style={{
                width: '34px', height: '34px', borderRadius: '8px',
                background: '#F1F5F9', border: '1px solid #E2E8F0',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: '#64748B', transition: 'all 0.2s',
              }}
              onMouseOver={e => { e.currentTarget.style.background='#FFF1F2'; e.currentTarget.style.color='#FB7185'; }}
              onMouseOut={e => { e.currentTarget.style.background='#F1F5F9'; e.currentTarget.style.color='#64748B'; }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </div>

        {/* Title */}
        <h3 style={{
          fontSize: '17px', fontWeight: 900, color: '#0F172A',
          marginBottom: '10px', lineHeight: 1.3,
          display: '-webkit-box', WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {report.title}
        </h3>

        {/* Course + date */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#64748B', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
            {report.courseName}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#94A3B8', fontSize: '12px', fontWeight: 600 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            {fmtDate(report.examDate)}
          </div>
        </div>
      </div>

      {/* ══════════ STATS SECTION ══════════ */}
      <div style={{ padding: '0 16px 12px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
        {/* Students */}
        <div style={{
          background: '#EFF6FF', borderRadius: '10px',
          padding: '10px 8px 8px', position: 'relative', overflow: 'hidden',
          border: '1px solid #DBEAFE', minWidth: 0,
          transition: 'transform 0.2s',
        }}>
          <div style={{ width: '22px', height: '22px', borderRadius: '6px', background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '6px' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </div>
          <div style={{ fontSize: '8px', color: '#64748B', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.5px', marginBottom: '2px' }}>Students</div>
          <div style={{ fontSize: '16px', fontWeight: 900, color: '#3B82F6', lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{totalStudents}</div>
          <div style={{ marginTop: '6px', height: '3px', borderRadius: '4px', background: '#3B82F6', width: '24px' }}/>
        </div>

        {/* Avg Marks */}
        <div style={{
          background: '#F3E8FF', borderRadius: '10px',
          padding: '10px 8px 8px', position: 'relative', overflow: 'hidden',
          border: '1px solid #E9D5FF', minWidth: 0,
          transition: 'transform 0.2s',
        }}>
          <div style={{ width: '22px', height: '22px', borderRadius: '6px', background: '#E9D5FF', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '6px' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
          </div>
          <div style={{ fontSize: '8px', color: '#64748B', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.5px', marginBottom: '2px' }}>Avg Marks</div>
          <div style={{ fontSize: '16px', fontWeight: 900, color: '#8B5CF6', lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{avgMarks}</div>
          <div style={{ marginTop: '6px', height: '3px', borderRadius: '4px', background: '#8B5CF6', width: '24px' }}/>
        </div>

        {/* Pass % */}
        <div style={{
          background: '#DCFCE7', borderRadius: '10px',
          padding: '10px 8px 8px', position: 'relative', overflow: 'hidden',
          border: '1px solid #BBF7D0', minWidth: 0,
          transition: 'transform 0.2s',
        }}>
          <div style={{ width: '22px', height: '22px', borderRadius: '6px', background: '#BBF7D0', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '6px' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>
          </div>
          <div style={{ fontSize: '8px', color: '#64748B', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.5px', marginBottom: '2px' }}>Pass %</div>
          <div style={{ fontSize: '16px', fontWeight: 900, color: '#22C55E', lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{passPct !== '—' ? `${passPct}%` : '—'}</div>
          <div style={{ marginTop: '6px', height: '3px', borderRadius: '4px', background: '#22C55E', width: '24px' }}/>
        </div>
      </div>

      {/* ══════════ FOOTER SECTION ══════════ */}
      <div style={{
        padding: '10px 16px',
        borderTop: '1px solid #F1F5F9',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: '8px', flexWrap: 'nowrap',
        background: '#FAFBFC',
      }}>
        {/* Date card */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: '#F1F5F9', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          </div>
          <div>
            <div style={{ fontSize: '9px', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Date</div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>{fmtDate(report.examDate)}</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Download PDF icon button */}
          <button
            onClick={downloadPDF}
            title="Download PDF"
            style={{
              width: '36px', height: '36px', borderRadius: '10px',
              background: 'white', border: '1.5px solid #E2E8F0',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: totalStudents ? 'pointer' : 'not-allowed',
              opacity: totalStudents ? 1 : 0.5,
              transition: 'all 0.2s',
              color: '#64748B',
            }}
            onMouseOver={e => { if (totalStudents) { e.currentTarget.style.background='#EFF6FF'; e.currentTarget.style.borderColor='#3B82F6'; e.currentTarget.style.color='#3B82F6'; }}}
            onMouseOut={e => { e.currentTarget.style.background='white'; e.currentTarget.style.borderColor='#E2E8F0'; e.currentTarget.style.color='#64748B'; }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          </button>

          {/* View Details button */}
          <button
            onClick={() => onView(report)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '9px 16px', borderRadius: '10px',
              background: 'linear-gradient(135deg, #3B82F6, #60A5FA)',
              color: 'white', border: 'none',
              fontSize: '13px', fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(59,130,246,0.35)',
              transition: 'all 0.25s',
            }}
            onMouseOver={e => { e.currentTarget.style.boxShadow='0 6px 20px rgba(59,130,246,0.5)'; e.currentTarget.style.transform='translateY(-1px)'; }}
            onMouseOut={e => { e.currentTarget.style.boxShadow='0 4px 14px rgba(59,130,246,0.35)'; e.currentTarget.style.transform='translateY(0)'; }}
          >
            {/* eye icon */}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            View Details
          </button>
        </div>
      </div>
    </div>
  );
}
