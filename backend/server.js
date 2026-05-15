const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  process.env.CLIENT_URL,
  /^http:\/\/192\.168\.\d+\.\d+:3000$/,
  /^http:\/\/10\.\d+\.\d+\.\d+:3000$/,
].filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (Electron, mobile apps, curl)
    if (!origin) return callback(null, true);
    const allowed = allowedOrigins.some(o =>
      o instanceof RegExp ? o.test(origin) : o === origin
    );
    if (allowed) return callback(null, true);
    callback(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,
};

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: allowedOrigins, methods: ['GET','POST'] }
});
app.set('io', io);

io.on('connection', socket => {
  socket.on('join_room', roomId => socket.join(roomId));
  socket.on('send_message', data => io.to(data.roomId).emit('receive_message', data));
  socket.on('disconnect', () => {});
});

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

app.use('/api/auth',        require('./routes/authRoutes'));
app.use('/api/users',       require('./routes/userRoutes'));
app.use('/api/courses',     require('./routes/courseRoutes'));
app.use('/api/assignments', require('./routes/assignmentRoutes'));
app.use('/api/assessments', require('./routes/assessmentRoutes'));
app.use('/api/timetable',   require('./routes/timetableRoutes'));
app.use('/api/calendar',    require('./routes/calendarRoutes'));
app.use('/api/results',     require('./routes/resultRoutes'));
app.use('/api/reports',     require('./routes/reportRoutes'));
app.use('/api/messages',    require('./routes/messageRoutes'));

app.get('/api/health', (_, res) => res.json({ status: 'OK' }));

app.use((err, req, res, next) => {
  const code = err.statusCode || 500;
  res.status(code).json({ success: false, message: err.message || 'Server Error' });
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => server.listen(process.env.PORT || 5000, () =>
    console.log(`Server running on port ${process.env.PORT || 5000}`)))
  .catch(err => { console.error(err); process.exit(1); });
