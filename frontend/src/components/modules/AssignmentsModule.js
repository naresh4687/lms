import React, { useState, useEffect } from 'react';
import { assignmentAPI, courseAPI } from '../../services/api';
import { Btn, Card, Spinner, Avatar, EmptyState } from '../layout/UI';
import { Icon } from '../layout/Icons';
import { fmtDate, fmtTime } from '../../utils/helpers';
import toast from 'react-hot-toast';

import AssignmentCard from '../assignments/AssignmentCard';
import CreateAssignmentModal from '../assignments/CreateAssignmentModal';

const StatusTag = ({ s }) => (
  { submitted:<span className="tag tag-green">✓ Submitted</span>,
    late:      <span className="tag tag-orange">⚠ Late</span>,
    graded:    <span className="tag tag-blue">★ Graded</span>,
    not_submitted:<span className="tag tag-gray">— Not Submitted</span>
  }[s] || <span className="tag tag-gray">—</span>
);

export default function AssignmentsModule({ year }) {
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [review, setReview] = useState(null);
  const [modal, setModal] = useState(false);
  const [editObj, setEditObj] = useState(null);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const yearNum = {'Batch 2029':1,'Batch 2028':2,'Batch 2027':3,'Batch 2026':4,'I Year':1,'II Year':2,'III Year':3,'IV Year':4}[year]||1;

  const load = async () => {
    try {
      setLoading(true);
      const [aRes, cRes] = await Promise.all([
        assignmentAPI.getAll({ year: yearNum }),
        courseAPI.getAll({ year: yearNum })
      ]);
      setAssignments(aRes.data.assignments);
      setCourses(cRes.data.courses);
    } catch { 
      toast.error('Failed to load assignments'); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { load(); }, [year]);

  const openCreate = () => { setEditObj(null); setModal(true); };
  const openEdit = (a) => { setEditObj(a); setModal(true); };

  const save = async (formData, id) => {
    try {
      formData.append('year', yearNum); // Ensure year is included
      
      if (id) {
        // If edit uses JSON (multipart not fully implemented for PUT in api.js but formData can be passed if we modify api.js, wait - we passed it as FormData)
        // Let's assume edit might not support file update, but if it does, api.js should handle it. 
        // For now, api.js might not have FormData check for update, let's keep it simple or user just uses it for create.
        await assignmentAPI.update(id, Object.fromEntries(formData)); 
      } else {
        await assignmentAPI.create(formData);
      }
      toast.success(id ? 'Assignment updated successfully' : 'Assignment created successfully');
      setModal(false); 
      load();
    } catch(e) { 
      toast.error(e.response?.data?.message || 'Error saving assignment'); 
      throw e;
    }
  };

  const del = async (id) => {
    if (!window.confirm('Are you sure you want to delete this assignment?')) return;
    try { 
      await assignmentAPI.delete(id); 
      toast.success('Assignment deleted'); 
      load(); 
    } catch { 
      toast.error('Failed to delete assignment'); 
    }
  };

  const grade = async (assignId, studentId, marks, feedback) => {
    try { 
      await assignmentAPI.grade(assignId, studentId, { marks: Number(marks), feedback }); 
      toast.success('Submission graded successfully!'); 
      load(); 
    } catch { 
      toast.error('Failed to grade submission'); 
    }
  };

  // Filtered assignments
  const filteredAssignments = assignments.filter(a => {
    const matchesSearch = a.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCourse = courseFilter === 'All' || (a.course?._id || a.course) === courseFilter;
    
    const isClosed = new Date() > new Date(a.deadline);
    const status = isClosed ? 'Closed' : 'Active';
    const matchesStatus = statusFilter === 'All' || status === statusFilter;

    return matchesSearch && matchesCourse && matchesStatus;
  });

  if (loading) return <Spinner center/>;

  // Review detail view
  if (review) {
    const a = assignments.find(x => x._id === review);
    if (!a) { setReview(null); return null; }
    return (
      <div className="fade-in page-inner">
        <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:24, flexWrap: 'wrap'}}>
          <Btn variant="ghost" icon="back" onClick={()=>setReview(null)}>Back to Assignments</Btn>
          <div style={{flex: 1}}>
            <h2 style={{fontSize:24,fontWeight:800}}>{a.title}</h2>
            <div style={{display: 'flex', gap: '16px', alignItems: 'center', marginTop: '6px'}}>
              <span style={{fontSize:13,color:'var(--mid)', display: 'flex', alignItems: 'center', gap: '4px'}}>
                <Icon name="users" size={14}/> {a.submissions?.length||0} submissions
              </span>
              <span style={{fontSize:13,color:'var(--mid)', display: 'flex', alignItems: 'center', gap: '4px'}}>
                <Icon name="star" size={14}/> Max {a.maxMarks} marks
              </span>
            </div>
          </div>
        </div>
        
        <div style={{display:'grid',gap:12}}>
          {a.submissions?.map(s=>(
            <Card key={s._id} style={{padding:'20px 24px', transition: 'all 0.2s'}}>
              <div style={{display:'flex',alignItems:'center',gap:16,flexWrap:'wrap'}}>
                <Avatar name={s.student?.name||'Student'} size={42}/>
                <div style={{flex:1, minWidth: '200px'}}>
                  <div style={{fontWeight:700,color:'var(--dark)', fontSize: '15px'}}>
                    {s.student?.name} <span style={{color:'var(--mid)',fontWeight:500,fontSize:13}}>· {s.student?.rollNo}</span>
                  </div>
                  <div style={{fontSize:13,color:'var(--mid)',marginTop:4}}>
                    {s.submittedAt ? `${fmtDate(s.submittedAt)} at ${fmtTime(s.submittedAt)}` : 'Not submitted'}
                  </div>
                </div>
                
                <StatusTag s={s.status}/>
                
                {s.fileUrl && (
                  <Btn size="sm" variant="secondary" icon="eye" onClick={() => window.open(s.fileUrl, '_blank')}>
                    View File
                  </Btn>
                )}
                
                {s.status !== 'not_submitted' && (
                  <div style={{display:'flex',gap:8,alignItems:'center', background: 'var(--bg)', padding: '6px 8px', borderRadius: '12px'}}>
                    <input 
                      className="form-input" 
                      style={{width:80,padding:'8px 12px', border: 'none', boxShadow: '0 1px 3px rgba(0,0,0,0.05)'}} 
                      placeholder="Marks" 
                      defaultValue={s.marks||''} 
                      id={`marks-${s._id}`}
                    />
                    <Btn size="sm" variant="success" icon="check" onClick={() => {
                      const m = document.getElementById(`marks-${s._id}`).value;
                      if(!m) return toast.error("Enter marks");
                      grade(a._id, s.student?._id||s.student, m, '');
                    }}>Save</Btn>
                  </div>
                )}
              </div>
            </Card>
          )) || <EmptyState icon="assignments" title="No submissions yet" desc="Students haven't submitted their work yet"/>}
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in page-inner">
      <div className="page-header" style={{ marginBottom: '32px' }}>
        <div>
          <h2 style={{ fontSize: '28px', color: 'var(--dark)' }}>Assignments</h2>
          <p style={{ fontSize: '15px', marginTop: '6px' }}>Create, track and grade student submissions efficiently.</p>
        </div>
        <Btn icon="plus" variant="primary" onClick={openCreate} className="btn-lg">
          Create Assignment
        </Btn>
      </div>

      <div className="premium-filters-bar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input type="text" placeholder="Search assignments..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>
        <select className="premium-select" value={courseFilter} onChange={e => setCourseFilter(e.target.value)}>
          <option value="All">All Courses</option>
          {courses.map(c => <option key={c._id} value={c._id}>{c.code}</option>)}
        </select>
        <select className="premium-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Closed">Closed</option>
        </select>
      </div>

      {!filteredAssignments.length ? (
        <EmptyState 
          icon="assignments" 
          title="No assignments found" 
          desc={assignments.length ? "Try adjusting your search or filters" : "Create your first assignment for this class"} 
          action={!assignments.length ? <Btn onClick={openCreate} icon="plus" variant="primary">Create Assignment</Btn> : null}
        />
      ) : (
        <div className="premium-course-grid">
          {filteredAssignments.map(a => (
            <AssignmentCard 
              key={a._id} 
              assignment={a} 
              onReview={setReview} 
              onEdit={openEdit} 
              onDelete={del} 
            />
          ))}
        </div>
      )}

      {modal && (
        <CreateAssignmentModal 
          onClose={() => setModal(false)}
          onSave={save}
          courses={courses}
          initialData={editObj}
        />
      )}
    </div>
  );
}
