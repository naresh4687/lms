import React, { useState, useEffect } from 'react';
import { reportAPI, courseAPI } from '../../services/api';
import { Btn, Modal, Spinner, EmptyState } from '../layout/UI';
import toast from 'react-hot-toast';

import AddReportModal from '../reports/AddReportModal';
import ReportCard from '../reports/ReportCard';
import ReportDetailsModal from '../reports/ReportDetailsModal';

export default function ReportsModule({ year }) {
  const [reports, setReports] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  
  const [modalOpen, setModalOpen] = useState(false);
  const [viewReport, setViewReport] = useState(null);

  const yearNum = { 'Batch 2029': 1, 'Batch 2028': 2, 'Batch 2027': 3, 'Batch 2026': 4, 'I Year': 1, 'II Year': 2, 'III Year': 3, 'IV Year': 4 }[year] || 1;

  const load = async () => {
    try {
      setLoading(true);
      const [rRes, cRes] = await Promise.all([
        reportAPI.getAll({ year: yearNum }),
        courseAPI.getAll({ year: yearNum }),
      ]);
      setReports(rRes.data.reports || []);
      setCourses(cRes.data.courses || []);
    } catch {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [year]);

  const handleCreate = async (form) => {
    try {
      await reportAPI.create({ ...form, year: yearNum });
      toast.success('Report created successfully');
      setModalOpen(false);
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to create report');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this report?')) return;
    try {
      await reportAPI.delete(id);
      toast.success('Report deleted');
      if (viewReport?._id === id) setViewReport(null);
      load();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleUploadMarks = async (id, file) => {
    try {
      const formData = new FormData();
      formData.append('marksFile', file);
      
      const toastId = toast.loading('Uploading marks...');
      const res = await reportAPI.uploadMarks(id, formData);
      toast.success('Marks uploaded successfully', { id: toastId });
      
      if (viewReport?._id === id) {
        setViewReport(res.data.report);
      }
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Upload failed');
    }
  };

  const downloadTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8,RegNo,StudentName,Marks,Remarks\n22AI001,Arun Kumar,45,Good\n22AI002,Priya S,38,Need improvement\n";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Marks_Template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredReports = reports.filter(r => {
    const mSearch = search.toLowerCase();
    const matchesSearch = r.title.toLowerCase().includes(mSearch) || r.courseName.toLowerCase().includes(mSearch);
    const matchesCourse = courseFilter ? r.courseId?._id === courseFilter || r.courseId === courseFilter : true;
    const matchesType = typeFilter ? r.examType === typeFilter : true;
    return matchesSearch && matchesCourse && matchesType;
  });

  if (loading) return <Spinner center />;

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h2>Reports</h2>
          <p>Upload and manage exam marks · {year}</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Btn icon="download" variant="secondary" onClick={downloadTemplate}>Excel Template</Btn>
          <Btn icon="plus" onClick={() => setModalOpen(true)} className="btn-primary">Add Report</Btn>
        </div>
      </div>

      <div style={{ background: 'white', padding: '16px 24px', borderRadius: 16, border: '1px solid var(--border)', marginBottom: 24, display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
        <div style={{ flex: 1, minWidth: 250, position: 'relative' }}>
          <svg style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--mid)' }} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input 
            className="premium-input" 
            placeholder="Search by report title or course..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            style={{ width: '100%', paddingLeft: 40 }} 
          />
        </div>
        <div style={{ width: '1px', height: 32, background: 'var(--border)', margin: '0 8px' }}></div>
        <div style={{ width: 220 }}>
          <select className="premium-input" style={{ width: '100%', cursor: 'pointer' }} value={courseFilter} onChange={e => setCourseFilter(e.target.value)}>
            <option value="">All Courses</option>
            {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>
        <div style={{ width: 180 }}>
          <select className="premium-input" style={{ width: '100%', cursor: 'pointer' }} value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
            <option value="">All Exam Types</option>
            <option value="CAT 1">CAT 1</option>
            <option value="CAT 2">CAT 2</option>
            <option value="Model Exam">Model Exam</option>
            <option value="Semester">Semester</option>
          </select>
        </div>
      </div>

      {!filteredReports.length ? (
        <EmptyState 
          icon="reports" 
          title="No reports found" 
          desc="Create a new report to get started"
          action={<Btn icon="plus" onClick={() => setModalOpen(true)}>Create Report</Btn>}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
          {filteredReports.map(r => (
            <ReportCard 
              key={r._id} 
              report={r} 
              onDelete={handleDelete} 
              onUpload={handleUploadMarks} 
              onView={setViewReport}
            />
          ))}
        </div>
      )}

      {modalOpen && (
        <AddReportModal 
          courses={courses} 
          onClose={() => setModalOpen(false)} 
          onSave={handleCreate} 
        />
      )}

      {viewReport && (
        <ReportDetailsModal report={viewReport} onClose={() => setViewReport(null)} />
      )}
    </div>
  );
}
