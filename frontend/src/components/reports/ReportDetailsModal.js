import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Icon } from '../layout/Icons';
import { fmtDate, grade } from '../../utils/helpers';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import ReportTable from './ReportTable';
import toast from 'react-hot-toast';

export default function ReportDetailsModal({ report, onClose }) {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  if (!report) return null;

  const marks = report.marks || [];
  const totalStudents = marks.length;
  let max = 0, sum = 0, passed = 0;
  
  marks.forEach(m => {
    if (m.marks > max) max = m.marks;
    sum += m.marks;
    if ((m.marks / report.maxMarks) >= 0.5) passed++;
  });
  
  const avg = totalStudents ? (sum / totalStudents).toFixed(1) : 0;
  const passPct = totalStudents ? ((passed / totalStudents) * 100).toFixed(1) : 0;

  const downloadPDF = () => {
    if (!report?.marks?.length) {
      toast.error("No marks available to download");
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setTextColor(51, 65, 85);
    doc.text('NEXUS Department of Excellence', 14, 20);
    
    doc.setFontSize(14);
    doc.text(`Report: ${report.title}`, 14, 30);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(`Course: ${report.courseName}`, 14, 40);
    doc.text(`Exam Type: ${report.examType}`, 14, 46);
    doc.text(`Academic Year: ${report.academicYear} | Semester: ${report.semester}`, 14, 52);
    doc.text(`Date: ${fmtDate(report.examDate)} | Max Marks: ${report.maxMarks}`, 14, 58);
    
    doc.text(`Students: ${totalStudents} | Highest: ${max} | Avg: ${avg} | Pass %: ${passPct}%`, 14, 68);

    const tableColumn = ["Reg No", "Student Name", "Marks", "Percentage", "Grade", "Remarks"];
    const tableRows = marks.map(m => {
      const pct = Math.round((m.marks / report.maxMarks) * 100);
      return [m.regNo, m.studentName, `${m.marks}/${report.maxMarks}`, `${pct}%`, grade(pct), m.remarks || '-'];
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 75,
      theme: 'grid',
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [125, 211, 252], textColor: 255 },
      alternateRowStyles: { fillColor: [248, 250, 252] }
    });

    doc.save(`Report_${report.title.replace(/\s+/g, '_')}.pdf`);
  };

  const modalContent = (
    <AnimatePresence>
      <motion.div 
        className="premium-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div 
          className="premium-modal"
          style={{ width: '100%', maxWidth: '960px', maxHeight: '90vh', borderRadius: '20px' }}
          initial={{ scale: 0.96, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 20 }}
          transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}
        >
          {/* Sticky Header */}
          <div className="premium-modal-header-sticky">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                <h3 className="premium-modal-title" style={{ margin: 0 }}>{report.title}</h3>
                <span className="course-badge" style={{ margin: 0, background: 'var(--pastel)', color: 'var(--sky)', borderColor: 'transparent' }}>{report.examType}</span>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--mid)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>
                {report.courseName} · Date: {fmtDate(report.examDate)} · Max Marks: {report.maxMarks}
              </p>
            </div>
            <button type="button" className="premium-modal-close" onClick={onClose}>
              <Icon name="x" size={18} />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="premium-modal-body" style={{ background: 'var(--bg)', padding: '32px 40px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '24px', marginBottom: '32px' }}>
              <div className="premium-detail-card" style={{ background: 'white', textAlign: 'center', padding: '24px 16px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                <div className="premium-detail-label" style={{ color: 'var(--mid)', marginBottom: '8px' }}>Total Students</div>
                <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--dark)' }}>{totalStudents}</div>
              </div>
              <div className="premium-detail-card" style={{ background: 'white', textAlign: 'center', padding: '24px 16px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                <div className="premium-detail-label" style={{ color: 'var(--mid)', marginBottom: '8px' }}>Highest Mark</div>
                <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--success)' }}>{max}</div>
              </div>
              <div className="premium-detail-card" style={{ background: 'white', textAlign: 'center', padding: '24px 16px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                <div className="premium-detail-label" style={{ color: 'var(--mid)', marginBottom: '8px' }}>Average Mark</div>
                <div style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent)' }}>{avg}</div>
              </div>
              <div className="premium-detail-card" style={{ background: 'white', textAlign: 'center', padding: '24px 16px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                <div className="premium-detail-label" style={{ color: 'var(--mid)', marginBottom: '8px' }}>Pass %</div>
                <div style={{ fontSize: '26px', fontWeight: 800, color: passPct >= 50 ? 'var(--success)' : 'var(--error)' }}>{passPct}%</div>
              </div>
            </div>

            <div style={{ background: 'white', borderRadius: '16px', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: '0 4px 16px rgba(15,23,42,0.04)' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', background: 'var(--white)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: 'var(--dark)' }}>Student Marks</h4>
                <span style={{ fontSize: '12px', color: 'var(--mid)', fontWeight: 600 }}>Showing {totalStudents} records</span>
              </div>
              <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                <ReportTable report={report} />
              </div>
            </div>
          </div>

          {/* Sticky Footer */}
          <div className="premium-modal-footer">
            <motion.button 
              type="button" 
              whileHover={{ scale: 1.02 }} 
              whileTap={{ scale: 0.98 }} 
              className="premium-btn premium-btn-secondary" 
              onClick={onClose}
            >
              Close
            </motion.button>
            <motion.button 
              type="button" 
              onClick={downloadPDF}
              disabled={!marks.length}
              whileHover={marks.length ? { scale: 1.02 } : {}} 
              whileTap={marks.length ? { scale: 0.98 } : {}} 
              className="premium-btn premium-btn-primary" 
              style={{ minWidth: '160px' }}
            >
              <Icon name="download" size={16} style={{ marginRight: '6px' }} /> Download PDF
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
