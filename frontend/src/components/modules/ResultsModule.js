import { useState, useEffect } from 'react';
import { resultAPI, userAPI } from '../../services/api';
import { Card, Spinner, Avatar, EmptyState } from '../layout/UI';
import { pctColor, grade } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function ResultsModule({ year }) {
  const [results,  setResults]  = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(()=>{
    resultAPI.getAll().then(r=>setResults(r.data.results)).catch(()=>toast.error('Failed')).finally(()=>setLoading(false));
  },[]);

  // Group by student
  const byStudent = results.reduce((acc,r)=>{
    const id = r.student?._id||r.student;
    if (!acc[id]) acc[id] = { student:r.student, results:[] };
    acc[id].results.push(r);
    return acc;
  },{});

  if (loading) return <Spinner center/>;
  if (!results.length) return (
    <div className="fade-in">
      <div className="page-header"><div><h2>Results</h2><p>Student marks and scores</p></div></div>
      <EmptyState icon="results" title="No results yet" desc="Results will appear after grading assignments and assessments"/>
    </div>
  );

  return (
    <div className="fade-in">
      <div className="page-header">
        <div><h2>Results</h2><p>Assignment marks and MCQ scores · {year}</p></div>
      </div>
      <Card style={{overflowX:'auto'}}>
        <table className="data-table">
          <thead>
            <tr>
              {['Student','Type','Subject','Marks','Percentage','Grade'].map(h=><th key={h}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {results.map((r,i)=>{
              const pct = r.percentage||Math.round((r.marks/r.maxMarks)*100);
              const g   = grade(pct);
              return (
                <tr key={i}>
                  <td>
                    <div style={{display:'flex',alignItems:'center',gap:10}}>
                      <Avatar name={r.student?.name||'Student'} size={30}/>
                      <div>
                        <div style={{fontWeight:600,fontSize:13}}>{r.student?.name}</div>
                        <div style={{fontSize:11,color:'var(--mid)'}}>{r.student?.rollNo}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className={`tag ${r.type==='mcq'?'tag-purple':'tag-blue'}`}>{r.type?.toUpperCase()}</span></td>
                  <td style={{fontSize:13,color:'var(--mid)'}}>{r.course?.name||r.assignment?.title||r.assessment?.title||'—'}</td>
                  <td><span style={{fontWeight:700,fontSize:14,color:pctColor(pct)}}>{r.marks}/{r.maxMarks}</span></td>
                  <td>
                    <div style={{display:'flex',alignItems:'center',gap:8}}>
                      <div className="progress-wrap" style={{width:60}}><div className="progress-fill" style={{width:`${pct}%`,background:pctColor(pct)}}/></div>
                      <span style={{fontSize:12,fontWeight:600,color:pctColor(pct)}}>{pct}%</span>
                    </div>
                  </td>
                  <td><span style={{padding:'4px 10px',background:pctColor(pct)+'22',color:pctColor(pct),borderRadius:8,fontSize:12,fontWeight:800}}>{g}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
