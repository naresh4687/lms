import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { courseAPI } from '../../services/api';
import { Btn, Card, Spinner, EmptyState } from '../layout/UI';
import { Icon } from '../layout/Icons';
import toast from 'react-hot-toast';
import CourseCard from '../courses/CourseCard';
import CreateCourseModal from '../courses/CreateCourseModal';
import AddLinkModal from '../courses/AddLinkModal';
import LessonCard from '../courses/LessonCard';
import CreateLessonModal from '../courses/CreateLessonModal';
import MaterialCard from '../courses/MaterialCard';

export default function CoursesModule({ year }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [editObj, setEditObj] = useState(null);
  const [lessonCreateOpen, setLessonCreateOpen] = useState(false);
  const [editLessonObj, setEditLessonObj] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const yearNum = {'Batch 2029': 1, 'Batch 2028': 2, 'Batch 2027': 3, 'Batch 2026': 4, 'I Year': 1, 'II Year': 2, 'III Year': 3, 'IV Year': 4}[year] || 1;

  const load = async () => {
    try {
      setLoading(true);
      const { data } = await courseAPI.getAll({ year: yearNum });
      setCourses(data.courses);
    } catch { 
      toast.error('Failed to load courses'); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { 
    load(); 
    setSelected(null);
    setSelectedLesson(null);
  }, [year]);

  const openCreate = () => { 
    setEditObj(null); 
    setModalOpen(true); 
  };

  const openEdit = (course) => { 
    setEditObj(course); 
    setModalOpen(true); 
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course? This action cannot be undone.')) return;
    try { 
      await courseAPI.delete(id); 
      setCourses(prev => prev.filter(c => c._id !== id));
      toast.success('Course deleted successfully'); 
    } catch { 
      toast.error('Failed to delete course'); 
    }
  };

  const handleModalSuccess = (newCourse, isUpdate) => {
    if (isUpdate) {
      setCourses(prev => prev.map(c => c._id === newCourse._id ? newCourse : c));
    } else {
      setCourses(prev => [newCourse, ...prev]);
    }
  };

  const handleUpdateCourse = (updatedCourse) => {
    setCourses(prev => prev.map(c => c._id === updatedCourse._id ? updatedCourse : c));
    if (selectedLesson) {
      const updatedLesson = updatedCourse.lessons.find(l => l._id === selectedLesson._id);
      if (updatedLesson) setSelectedLesson(updatedLesson);
    }
  };

  // Lesson actions
  const openCreateLesson = () => { setEditLessonObj(null); setLessonCreateOpen(true); };
  const openEditLesson = (lesson) => { setEditLessonObj(lesson); setLessonCreateOpen(true); };
  const handleDeleteLesson = async (lid) => {
    if (!window.confirm('Delete this lesson and all its materials?')) return;
    try {
      const { data } = await courseAPI.deleteLesson(selected, lid);
      handleUpdateCourse(data.course);
      toast.success('Lesson deleted');
    } catch { toast.error('Failed to delete lesson'); }
  };

  const uploadFile = async (cid, file, lid) => {
    const fd = new FormData(); 
    fd.append('file', file);
    try { 
      const toastId = toast.loading('Uploading file...');
      const { data } = lid 
        ? await courseAPI.uploadLessonFile(cid, lid, fd)
        : await courseAPI.uploadFile(cid, fd); 
      
      toast.success('File uploaded successfully', { id: toastId }); 
      handleUpdateCourse(data.course);
    } catch (error) { 
      toast.error(error.response?.data?.message || 'Upload failed'); 
    }
  };

  const delFile = async (cid, fid, lid) => {
    if (!window.confirm('Delete this material?')) return;
    try { 
      const { data } = lid
        ? await courseAPI.deleteLessonMaterial(cid, lid, fid)
        : await courseAPI.deleteFile(cid, fid); 
      
      toast.success('Material removed'); 
      handleUpdateCourse(data.course);
    } catch { 
      toast.error('Failed to delete material'); 
    }
  };

  const filteredCourses = courses.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return <Spinner center/>;

  // Course detail view
  if (selected) {
    const course = courses.find(c => c._id === selected);
    if (!course) { setSelected(null); return null; }
    
    // Sub-view: Selected Lesson
    if (selectedLesson) {
      const materials = selectedLesson.materials || [];
      return (
        <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} className="courses-page-wrapper">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
            <Btn variant="ghost" onClick={() => setSelectedLesson(null)}>
              <Icon name="chevron-left" size={16}/> Back to Lessons
            </Btn>
            <div>
              <h2 style={{ fontSize: 24, fontWeight: 800, color: 'var(--dark)' }}>{selectedLesson.title}</h2>
              <span style={{ fontSize: 13, color: 'var(--mid)', fontWeight: 600 }}>{course.name}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, marginBottom: 32 }}>
            <label className="btn btn-primary btn-md" style={{ cursor: 'pointer' }}>
              <Icon name="upload" size={14}/> Upload File
              <input type="file" hidden onChange={e => e.target.files[0] && uploadFile(course._id, e.target.files[0], selectedLesson._id)}/>
            </label>
            <Btn variant="lavender" icon="link" onClick={() => setLinkModalOpen(true)}>Add URL Link</Btn>
          </div>

          {!materials.length ? (
            <EmptyState icon="folder" title="Lesson is empty" desc="Start by uploading files or adding links to this lesson." />
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {materials.map(m => (
                <MaterialCard 
                  key={m._id} 
                  material={{ ...m, lessonId: selectedLesson._id }} 
                  courseId={course._id} 
                  onDelete={delFile} 
                />
              ))}
            </div>
          )}

          <AddLinkModal 
            isOpen={linkModalOpen}
            onClose={() => setLinkModalOpen(false)}
            onSuccess={handleUpdateCourse}
            courseId={course._id}
            lessonId={selectedLesson._id}
          />
        </motion.div>
      );
    }

    // Main detail view: Lesson Folders
    const rootMaterials = course.materials || [];
    const lessons = [...(course.lessons || [])].sort((a,b) => a.order - b.order);

    return (
      <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} className="courses-page-wrapper">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Btn variant="ghost" onClick={() => setSelected(null)}>
              <Icon name="chevron-left" size={16}/> Back to Courses
            </Btn>
            <div>
              <h2 style={{ fontSize: 24, fontWeight: 800, color: 'var(--dark)' }}>{course.name}</h2>
              <span style={{ fontSize: 13, color: 'var(--mid)', fontWeight: 600 }}>{course.code} · Manage Lessons</span>
            </div>
          </div>
          <Btn icon="plus" onClick={openCreateLesson}>Create Lesson</Btn>
        </div>
        
        {/* Lesson Folders Section */}
        <div className="section-divider">
          <span className="section-divider-text">Lesson Folders</span>
          <div className="section-divider-line"></div>
        </div>

        {!lessons.length ? (
          <EmptyState 
            icon="folder" 
            title="No lessons created" 
            desc="Create folders to organize your materials by lesson or week."
            action={<Btn onClick={openCreateLesson} icon="plus">Create First Lesson</Btn>}
          />
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            {lessons.map(l => (
              <LessonCard 
                key={l._id} 
                lesson={l} 
                onOpen={setSelectedLesson} 
                onEdit={openEditLesson} 
                onDelete={handleDeleteLesson} 
              />
            ))}
          </div>
        )}

        {/* General Materials Section (Backward compatibility) */}
        {rootMaterials.length > 0 && (
          <>
            <div className="section-divider" style={{ marginTop: 48 }}>
              <span className="section-divider-text">General Materials</span>
              <div className="section-divider-line"></div>
            </div>
            <div style={{ display: 'grid', gap: 12 }}>
              {rootMaterials.map(m => (
                <MaterialCard 
                  key={m._id} 
                  material={m} 
                  courseId={course._id} 
                  onDelete={delFile} 
                />
              ))}
            </div>
          </>
        )}

        {rootMaterials.length === 0 && lessons.length > 0 && (
          <div style={{ display: 'flex', gap: 12, marginTop: 40, justifyContent: 'center' }}>
            <label className="btn btn-ghost btn-sm" style={{ cursor: 'pointer' }}>
              <Icon name="upload" size={12}/> Upload to General
              <input type="file" hidden onChange={e => e.target.files[0] && uploadFile(course._id, e.target.files[0])}/>
            </label>
            <Btn variant="ghost" size="sm" icon="link" onClick={() => setLinkModalOpen(true)}>Add Link to General</Btn>
          </div>
        )}
        
        <CreateLessonModal 
          isOpen={lessonCreateOpen}
          onClose={() => setLessonCreateOpen(false)}
          onSuccess={handleUpdateCourse}
          courseId={course._id}
          initialData={editLessonObj}
        />

        <AddLinkModal 
          isOpen={linkModalOpen}
          onClose={() => setLinkModalOpen(false)}
          onSuccess={handleUpdateCourse}
          courseId={course._id}
        />
      </motion.div>
    );
  }

  // Main Courses Grid
  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} className="courses-page-wrapper">
      <div className="page-header" style={{ marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h2 style={{ fontSize: 28, fontWeight: 800 }}>Courses</h2>
          <p style={{ fontSize: 14, color: 'var(--mid)', marginTop: 4 }}>
            Manage curriculum and learning materials for {year}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', width: '100%', justifyContent: 'flex-start', maxWidth: 600 }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <div style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--light)' }}>
              <Icon name="search" size={16}/>
            </div>
            <input 
              type="text" 
              placeholder="Search courses..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input"
              style={{ paddingLeft: 40, width: '100%', borderRadius: 12 }}
            />
            {searchQuery && (
              <button className="premium-search-clear" onClick={() => setSearchQuery('')}>
                <Icon name="x" size={14}/>
              </button>
            )}
          </div>
          <Btn icon="plus" onClick={openCreate} className="premium-btn-primary">
            Create Course
          </Btn>
        </div>
      </div>

      {!courses.length ? (
        <EmptyState 
          icon="book" 
          title="No courses created yet" 
          desc={`Get started by setting up the first course for ${year}.`}
          action={<Btn onClick={openCreate} icon="plus" className="premium-btn-primary">Create Course</Btn>}
        />
      ) : filteredCourses.length === 0 ? (
        <EmptyState 
          icon="search" 
          title="No matching courses" 
          desc="Try adjusting your search query."
          action={<Btn onClick={() => setSearchQuery('')} variant="ghost">Clear Search</Btn>}
        />
      ) : (
        <div className="premium-course-grid">
          <AnimatePresence>
            {filteredCourses.map(c => (
              <CourseCard 
                key={c._id} 
                course={c} 
                onOpen={(id) => setSelected(id)} 
                onEdit={openEdit} 
                onDelete={handleDelete} 
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      <CreateCourseModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        onSuccess={handleModalSuccess} 
        initialData={editObj} 
        yearNum={yearNum}
        currentCourseCount={courses.length}
      />
    </motion.div>
  );
}
