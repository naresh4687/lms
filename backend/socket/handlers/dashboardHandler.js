let onlineUsers = new Set();

const dashboardHandler = (io, socket) => {
  // Add user to online list
  onlineUsers.add(socket.user._id.toString());
  
  // Broadcast updated count to all
  io.emit('online_count_update', onlineUsers.size);

  socket.on('get_online_count', () => {
    socket.emit('online_count_update', onlineUsers.size);
  });

  socket.on('disconnect', () => {
    onlineUsers.delete(socket.user._id.toString());
    io.emit('online_count_update', onlineUsers.size);
  });
};

module.exports = dashboardHandler;
