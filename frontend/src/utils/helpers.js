export const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) : '—';
export const fmtTime = d => d ? new Date(d).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}) : '—';
export const fmtSize = b => b > 1048576 ? `${(b/1048576).toFixed(1)} MB` : b > 1024 ? `${(b/1024).toFixed(0)} KB` : `${b} B`;
export const grade  = p => p>=90?'O':p>=80?'A+':p>=70?'A':p>=60?'B+':p>=50?'B':'F';
export const gradeColor = g => ({O:'#16a34a','A+':'#0284c7',A:'#0369a1','B+':'#d97706',B:'#ea580c',F:'#e11d48'}[g]||'#64748b');
export const pctColor = p => p>=75?'#16a34a':p>=50?'#d97706':'#e11d48';
export const initials = n => n?.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()||'?';
export const roomId  = (a,b) => [a,b].sort().join('_');

export const FILE_COLORS = {
  pdf:   { bg:'#FFF1F2', color:'#e11d48', icon:'📄' },
  ppt:   { bg:'#FFF7ED', color:'#ea580c', icon:'📊' },
  doc:   { bg:'#EFF6FF', color:'#3b82f6', icon:'📝' },
  video: { bg:'#EDE9FE', color:'#7c3aed', icon:'🎬' },
  link:  { bg:'#F0FDF4', color:'#16a34a', icon:'🔗' },
  other: { bg:'#F8FAFC', color:'#64748b', icon:'📎' },
};
