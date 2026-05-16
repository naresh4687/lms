import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  withCredentials: true,
});

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('lms_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('lms_token');
      localStorage.removeItem('lms_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// Auth
export const authAPI = {
  login:          data => api.post('/auth/login', data),
  register:       data => api.post('/auth/register', data),
  getMe:          ()   => api.get('/auth/me'),
  updateProfile:  data => {
    console.log('🔌 updateProfile API called');
    if (data instanceof FormData) {
      console.log('📤 Sending FormData to /auth/profile');
      return api.put('/auth/profile', data, { headers:{'Content-Type':'multipart/form-data'} });
    }
    console.log('📤 Sending JSON to /auth/profile');
    return api.put('/auth/profile', data);
  },
  changePassword: data => api.put('/auth/changepassword', data),
};

// Courses
export const courseAPI = {
  getAll:     params => api.get('/courses', { params }),
  create:     data   => api.post('/courses', data),
  getOne:     id     => api.get(`/courses/${id}`),
  update:     (id,d) => api.put(`/courses/${id}`, d),
  delete:     id     => api.delete(`/courses/${id}`),
  uploadFile: (id,f) => api.post(`/courses/${id}/files`, f),
  deleteFile: (id,fid) => api.delete(`/courses/${id}/files/${fid}`),
  addLink:    (id,d) => api.post(`/courses/${id}/links`, d),
  
  // Lessons
  createLesson: (id,d) => api.post(`/courses/${id}/lessons`, d),
  updateLesson: (id,lid,d) => api.put(`/courses/${id}/lessons/${lid}`, d),
  deleteLesson: (id,lid) => api.delete(`/courses/${id}/lessons/${lid}`),
  uploadLessonFile: (id,lid,f) => api.post(`/courses/${id}/lessons/${lid}/files`, f),
  addLessonLink: (id,lid,d) => api.post(`/courses/${id}/lessons/${lid}/links`, d),
  deleteLessonMaterial: (id,lid,mid) => api.delete(`/courses/${id}/lessons/${lid}/materials/${mid}`),
  trackDownload: (id, mid, lid) => api.patch(lid ? `/courses/${id}/lessons/${lid}/materials/${mid}/download` : `/courses/${id}/materials/${mid}/download`),
};

// Assignments
export const assignmentAPI = {
  getAll:    params  => api.get('/assignments', { params }),
  create:    data    => {
    if (data instanceof FormData) {
      return api.post('/assignments', data, { headers:{'Content-Type':'multipart/form-data'} });
    }
    return api.post('/assignments', data);
  },
  getOne:    id      => api.get(`/assignments/${id}`),
  update:    (id,d)  => api.put(`/assignments/${id}`, d),
  delete:    id      => api.delete(`/assignments/${id}`),
  grade:     (id,sid,d) => api.put(`/assignments/${id}/grade/${sid}`, d),
  submit:    (id,f)  => api.post(`/assignments/${id}/submit`, f, { headers:{'Content-Type':'multipart/form-data'} }),
  getMy:     ()      => api.get('/assignments/student/my'),
};

// Assessments
export const assessmentAPI = {
  getAll:       params  => api.get('/assessments', { params }),
  create:       data    => api.post('/assessments', data),
  getOne:       id      => api.get(`/assessments/${id}`),
  update:       (id,d)  => api.put(`/assessments/${id}`, d),
  delete:       id      => api.delete(`/assessments/${id}`),
  verifyKey:    (id,d)  => api.post(`/assessments/${id}/verify-passkey`, d),
  submit:       (id,d)  => api.post(`/assessments/${id}/submit`, d),
  getAttempts:  id      => api.get(`/assessments/${id}/attempts`),
  bulkPreview:  data    => api.post('/assessments/bulk-preview', data, { headers:{'Content-Type':'multipart/form-data'} }),
};

// Timetable
export const timetableAPI = {
  get:    params => api.get('/timetable', { params }),
  update: data   => api.put('/timetable', data),
  upload: data   => api.post('/timetable/upload', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

// Results
export const resultAPI = {
  getAll: params => api.get('/results', { params }),
  getMy:  ()     => api.get('/results/my'),
};

// Reports
export const reportAPI = {
  getAll:  params  => api.get('/reports', { params }),
  create:  data    => api.post('/reports', data),
  update:  (id,d)  => api.put(`/reports/${id}`, d),
  delete:  id      => api.delete(`/reports/${id}`),
  uploadMarks: (id, d) => api.post(`/reports/${id}/upload-marks`, d, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

// Messages & Notifications
export const messageAPI = {
  getContacts: ()   => api.get('/messages/contacts'),
  getMessages: uid  => api.get(`/messages/${uid}`),
  send:        (uid,d) => api.post(`/messages/${uid}`, d),
  getUnread:   ()   => api.get('/messages/unread'),
  getNotifications: () => api.get('/messages/notifications'),
  markNotificationRead: id => api.put(`/messages/notifications/${id}`),
};

// Users
export const userAPI = {
  getStudents: params => api.get('/users/students', { params }),
  getFaculty:  ()     => api.get('/users/faculty'),
};

// Calendar
export const calendarAPI = {
  getEvents: params => api.get('/calendar', { params }),
  create:    data   => api.post('/calendar', data),
  update:    (id,d) => api.put(`/calendar/${id}`, d),
  delete:    id     => api.delete(`/calendar/${id}`),
};
