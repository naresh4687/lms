const { Server } = require('socket.io');
const socketAuth = require('./middleware/auth');
const messageHandler = require('./handlers/messageHandler');
const notificationHandler = require('./handlers/notificationHandler');
const dashboardHandler = require('./handlers/dashboardHandler');

const initSocket = (server, allowedOrigins) => {
  const io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  // Use authentication middleware
  io.use(socketAuth);

  io.on('connection', (socket) => {
    console.log(`⚡ Socket connected: ${socket.user.name} (${socket.id})`);

    // Register handlers
    messageHandler(io, socket);
    notificationHandler(io, socket);
    dashboardHandler(io, socket);

    socket.on('error', (err) => {
      console.error('Socket error:', err);
    });
  });

  return io;
};

module.exports = initSocket;
