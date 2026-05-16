const notificationHandler = (io, socket) => {
  // Every user joins their own private room for notifications
  const userRoom = `user_${socket.user._id}`;
  socket.join(userRoom);

  // Users can also join role-based rooms (e.g., 'role_student', 'role_faculty')
  const roleRoom = `role_${socket.user.role}`;
  socket.join(roleRoom);

  // If student, join year-based room (e.g., 'year_1', 'year_2')
  if (socket.user.role === 'student' && socket.user.year) {
    socket.join(`year_${socket.user.year}`);
  }

  console.log(`User ${socket.user.name} (${socket.user.role}) joined notification rooms`);

  socket.on('disconnect', () => {
    console.log(`User ${socket.user.name} disconnected`);
  });
};

module.exports = notificationHandler;
