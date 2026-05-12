import React from 'react';
import { pctColor, grade } from '../../utils/helpers';
import { Avatar } from '../layout/UI';

export default function ReportTable({ report }) {
  if (!report || !report.marks || report.marks.length === 0) {
    return <div style={{ padding: 20, textAlign: 'center', color: 'var(--mid)' }}>No marks uploaded yet.</div>;
  }

  return (
    <div style={{ overflowX: 'auto', background: 'white', borderRadius: 12, border: '1px solid var(--border)' }}>
      <table className="data-table">
        <thead>
          <tr>
            <th style={{ padding: '16px 20px', fontSize: 12, color: 'var(--mid)', textTransform: 'uppercase', letterSpacing: 1, background: 'var(--bg)', borderBottom: '2px solid var(--border)' }}>Reg No</th>
            <th style={{ padding: '16px 20px', fontSize: 12, color: 'var(--mid)', textTransform: 'uppercase', letterSpacing: 1, background: 'var(--bg)', borderBottom: '2px solid var(--border)' }}>Student Name</th>
            <th style={{ padding: '16px 20px', fontSize: 12, color: 'var(--mid)', textTransform: 'uppercase', letterSpacing: 1, background: 'var(--bg)', borderBottom: '2px solid var(--border)' }}>Marks</th>
            <th style={{ padding: '16px 20px', fontSize: 12, color: 'var(--mid)', textTransform: 'uppercase', letterSpacing: 1, background: 'var(--bg)', borderBottom: '2px solid var(--border)' }}>Percentage</th>
            <th style={{ padding: '16px 20px', fontSize: 12, color: 'var(--mid)', textTransform: 'uppercase', letterSpacing: 1, background: 'var(--bg)', borderBottom: '2px solid var(--border)' }}>Grade</th>
            <th style={{ padding: '16px 20px', fontSize: 12, color: 'var(--mid)', textTransform: 'uppercase', letterSpacing: 1, background: 'var(--bg)', borderBottom: '2px solid var(--border)' }}>Remarks</th>
          </tr>
        </thead>
        <tbody>
          {report.marks.map((m, i) => {
            const pct = Math.round((m.marks / report.maxMarks) * 100);
            const g = grade(pct);
            return (
              <tr key={i} style={{ transition: 'background 0.2s', borderBottom: '1px solid var(--border)' }} className="hover-row">
                <td style={{ padding: '16px 20px', color: 'var(--mid)', fontSize: 13, fontWeight: 600 }}>{m.regNo}</td>
                <td style={{ padding: '16px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Avatar name={m.studentName} size={32} />
                    <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--dark)' }}>{m.studentName}</span>
                  </div>
                </td>
                <td style={{ padding: '16px 20px' }}><span style={{ fontWeight: 800, fontSize: 15, color: pctColor(pct) }}>{m.marks} <span style={{ color: 'var(--light)', fontSize: 12 }}>/ {report.maxMarks}</span></span></td>
                <td style={{ padding: '16px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="progress-wrap" style={{ width: 80, height: 8, borderRadius: 12, background: 'var(--border)' }}>
                      <div className="progress-fill" style={{ width: `${pct}%`, background: pctColor(pct), height: '100%', borderRadius: 12 }}/>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 800, color: pctColor(pct) }}>{pct}%</span>
                  </div>
                </td>
                <td style={{ padding: '16px 20px' }}>
                  <span style={{ padding: '6px 12px', background: pctColor(pct) + '1A', color: pctColor(pct), border: `1px solid ${pctColor(pct)}33`, borderRadius: 10, fontSize: 12, fontWeight: 800, display: 'inline-block' }}>
                    {g}
                  </span>
                </td>
                <td style={{ padding: '16px 20px', color: 'var(--mid)', fontSize: 13 }}>{m.remarks || '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
