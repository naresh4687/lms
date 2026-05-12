import { useState, useEffect, useRef, useMemo } from 'react';
import { assessmentAPI, courseAPI } from '../../services/api';
import { Btn, Card, Spinner, EmptyState } from '../layout/UI';
import toast from 'react-hot-toast';
import AssessmentCard from '../assessments/AssessmentCard';
import CreateAssessmentModal from '../assessments/CreateAssessmentModal';

export default function AssessmentModule({ year }) {
  const [assessments, setAssessments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState('list'); // list | passkey | test | result
  
  // Filtering
  const [searchTerm, setSearchTerm] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all | active | draft

  // Test Attempt State
  const [activeTest, setActiveTest] = useState(null);
  const [passKey, setPassKey] = useState('');
  const [questions, setQuestions] = useState([]);
  const [selected, setSelected] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [result, setResult] = useState(null);
  const timerRef = useRef();

  const yearNum = { 'Batch 2029': 1, 'Batch 2028': 2, 'Batch 2027': 3, 'Batch 2026': 4, 'I Year': 1, 'II Year': 2, 'III Year': 3, 'IV Year': 4 }[year] || 1;

  const loadData = async () => {
    try {
      setLoading(true);
      const [aRes, cRes] = await Promise.all([
        assessmentAPI.getAll({ year: yearNum }),
        courseAPI.getAll({ year: yearNum })
      ]);
      setAssessments(aRes.data.assessments);
      setCourses(cRes.data.courses);
    } catch (e) {
      toast.error('Failed to load assessments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [yearNum]);

  // Timer logic for attempts
  useEffect(() => {
    if (mode === 'test' && timeLeft > 0) {
      timerRef.current = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    } else if (mode === 'test' && timeLeft === 0 && questions.length) {
      submitTest();
    }
    return () => clearTimeout(timerRef.current);
  }, [mode, timeLeft, questions.length]);

  const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const startAttempt = async () => {
    if (!passKey.trim()) return toast.error('Enter pass key to start');
    try {
      const { data } = await assessmentAPI.verifyKey(activeTest._id, { passKey });
      setQuestions(data.assessment.questions);
      setTimeLeft(data.assessment.duration * 60);
      setSelected({});
      setMode('test');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Invalid pass key');
    }
  };

  const submitTest = async () => {
    clearTimeout(timerRef.current);
    try {
      const answers = Object.entries(selected).map(([questionId, selectedOption]) => ({ questionId, selectedOption }));
      const { data } = await assessmentAPI.submit(activeTest._id, { answers, timeTaken: activeTest.duration * 60 - timeLeft });
      setResult(data.result);
      setMode('result');
      toast.success('Test submitted successfully');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to submit test');
    }
  };

  const handleCreateSuccess = async (payload) => {
    try {
      await assessmentAPI.create({ ...payload, year: yearNum });
      toast.success('Assessment created successfully');
      setModalOpen(false);
      loadData();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to create assessment');
      throw e; // let modal know it failed
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this assessment?')) return;
    try {
      await assessmentAPI.delete(id);
      toast.success('Assessment deleted');
      loadData();
    } catch (e) {
      toast.error('Failed to delete assessment');
    }
  };

  // Filtering
  const filteredAssessments = useMemo(() => {
    return assessments.filter(a => {
      const matchesSearch = a.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            a.course?.code?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCourse = courseFilter ? a.course?._id === courseFilter : true;
      const matchesStatus = statusFilter === 'all' ? true : 
                            statusFilter === 'active' ? a.isActive : !a.isActive;
      return matchesSearch && matchesCourse && matchesStatus;
    });
  }, [assessments, searchTerm, courseFilter, statusFilter]);

  if (loading) return <Spinner center />;

  // ---------------- Views ----------------

  if (mode === 'passkey') return (
    <div className="fade-in" style={{ maxWidth: 440, margin: '60px auto' }}>
      <Card style={{ textAlign: 'center', padding: 40 }}>
        <div className="passkey-icon">🔑</div>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>{activeTest?.title}</h2>
        <p style={{ color: 'var(--mid)', fontSize: 14, marginBottom: 28 }}>{activeTest?.duration} min · {activeTest?.questions?.length || 0} questions</p>
        <div className="form-group">
          <label className="form-label">Enter Pass Key</label>
          <input className="form-input" value={passKey} onChange={e => setPassKey(e.target.value)} placeholder="Enter test pass key" style={{ textAlign: 'center', letterSpacing: 4, fontSize: 16 }} />
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 8 }}>
          <Btn variant="ghost" onClick={() => { setMode('list'); setPassKey(''); setActiveTest(null); }}>Cancel</Btn>
          <Btn size="lg" onClick={startAttempt}>Start Test →</Btn>
        </div>
      </Card>
    </div>
  );

  if (mode === 'test') return (
    <div className="fade-in premium-test-container">
      <div className="premium-test-header">
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--dark)' }}>{activeTest?.title}</h2>
          <span style={{ fontSize: 13, color: 'var(--mid)', fontWeight: 600 }}>{Object.keys(selected).length} / {questions.length} answered</span>
        </div>
        <div className={`timer-badge ${timeLeft < 120 ? 'danger' : ''}`}>
          {fmt(timeLeft)}
        </div>
      </div>
      
      {questions.map((q, qi) => (
        <Card key={q._id} style={{ marginBottom: 16, padding: 24, border: '1px solid var(--border)' }}>
          <div style={{ fontWeight: 600, color: 'var(--dark)', marginBottom: 16, fontSize: 15 }}>
            <span style={{ color: 'var(--sky)', fontWeight: 800, marginRight: 8 }}>Q{qi + 1}.</span> 
            {q.question}
          </div>
          <div className="options-grid">
            {q.options.map((opt, oi) => (
              <div key={oi} className={`premium-mcq-opt ${selected[q._id] === oi ? 'selected' : ''}`} onClick={() => setSelected(s => ({ ...s, [q._id]: oi }))}>
                <div className="opt-radio">
                  {selected[q._id] === oi && <div className="opt-radio-inner" />}
                </div>
                <span style={{ fontSize: 14 }}>{opt.text}</span>
              </div>
            ))}
          </div>
        </Card>
      ))}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, padding: '20px 0', borderTop: '1px solid var(--border)' }}>
        <span style={{ fontSize: 13, color: 'var(--mid)', fontWeight: 600 }}>Review your answers before submitting.</span>
        <Btn size="lg" onClick={submitTest}>Submit Test →</Btn>
      </div>
    </div>
  );

  if (mode === 'result' && result) return (
    <div className="fade-in premium-result-container">
      <Card style={{ textAlign: 'center', padding: 48, marginBottom: 24, background: 'linear-gradient(135deg, white, var(--pastel))' }}>
        <div style={{ fontSize: 64, marginBottom: 16, animation: 'modalPop 0.5s ease' }}>{result.passed ? '🏆' : '📚'}</div>
        <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8, color: 'var(--dark)' }}>Test Submitted!</h2>
        <div style={{ fontSize: 56, fontWeight: 800, color: 'var(--sky)', margin: '16px 0', textShadow: '0 4px 12px rgba(125,211,252,0.3)' }}>{result.score} <span style={{ fontSize: 24, color: 'var(--mid)' }}>/ {result.totalMarks}</span></div>
        <div style={{ fontSize: 18, color: 'var(--mid)', marginBottom: 16, fontWeight: 600 }}>{result.percentage}% Score</div>
        <span className={`premium-badge ${result.passed ? 'tag-green' : 'tag-red'}`} style={{ fontSize: 15, padding: '8px 20px' }}>
          {result.passed ? '✓ Passed' : '✗ Failed'}
        </span>
      </Card>
      
      <h3 className="premium-section-title" style={{ marginBottom: 16 }}>Detailed Analysis</h3>
      {result.graded?.map((g, i) => (
        <div key={i} className={`premium-graded-card ${g.isCorrect ? 'correct' : 'wrong'}`}>
          <div className="g-header">
            <span className="g-qnum">Q{i + 1}</span>
            <span className="g-qtext">{questions[i]?.question}</span>
          </div>
          <div className="g-res">
            {g.isCorrect ? (
              <span className="g-status correct">✓ Correct</span>
            ) : (
              <span className="g-status wrong">✗ Wrong · <span style={{ color: 'var(--mid)', fontWeight: 500 }}>Correct Answer: {questions[i]?.options[g.correctOption]?.text}</span></span>
            )}
          </div>
        </div>
      ))}
      <div style={{ textAlign: 'center', marginTop: 32 }}>
        <Btn variant="secondary" size="lg" onClick={() => { setMode('list'); setResult(null); setActiveTest(null); setPassKey(''); }}>Back to Dashboard</Btn>
      </div>
    </div>
  );

  // Default List View
  return (
    <div className="fade-in premium-page">
      <div className="premium-page-header">
        <div>
          <h2 className="premium-page-title">Assessment (MCQ)</h2>
          <p className="premium-page-subtitle">Create and manage online objective tests</p>
        </div>
        <Btn icon="plus" size="lg" onClick={() => setModalOpen(true)}>Create Assessment</Btn>
      </div>

      <div className="premium-filters-bar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input type="text" placeholder="Search assessments..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
        <select className="premium-select" value={courseFilter} onChange={e => setCourseFilter(e.target.value)}>
          <option value="">All Courses</option>
          {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <select className="premium-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {!filteredAssessments.length ? (
        <EmptyState icon="assessment" title="No assessments found" desc={assessments.length ? "No tests match your current filters." : "Create your first MCQ test to evaluate students."} action={!assessments.length && <Btn onClick={() => setModalOpen(true)} icon="plus">Create Assessment</Btn>} />
      ) : (
        <div className="premium-assessments-grid">
          {filteredAssessments.map(a => (
            <AssessmentCard 
              key={a._id} 
              assessment={a} 
              onAttempt={() => { setActiveTest(a); setMode('passkey'); }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {modalOpen && (
        <CreateAssessmentModal 
          courses={courses} 
          onClose={() => setModalOpen(false)} 
          onSuccess={handleCreateSuccess} 
        />
      )}
    </div>
  );
}
