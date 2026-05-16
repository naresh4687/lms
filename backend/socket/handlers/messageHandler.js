const { Message } = require('../../models/index');

const messageHandler = (io, socket) => {
  // Join a private chat room
  socket.on('join_chat', (targetUserId) => {
    if (!targetUserId) return;
    const roomId = [socket.user._id.toString(), targetUserId].sort().join('_');
    socket.join(roomId);
    console.log(`User ${socket.user.name} joined room: ${roomId}`);
  });

  // Handle typing indicator
  socket.on('typing', (data) => {
    const { receiverId } = data;
    const roomId = [socket.user._id.toString(), receiverId].sort().join('_');
    socket.to(roomId).emit('user_typing', { userId: socket.user._id });
  });

  socket.on('stop_typing', (data) => {
    const { receiverId } = data;
    const roomId = [socket.user._id.toString(), receiverId].sort().join('_');
    socket.to(roomId).emit('user_stop_typing', { userId: socket.user._id });
  });

  // Mark message as read
  socket.on('message_read', async (data) => {
    const { messageId, senderId } = data;
    try {
      await Message.findByIdAndUpdate(messageId, { isRead: true, readAt: new Date() });
      const roomId = [socket.user._id.toString(), senderId].sort().join('_');
      socket.to(roomId).emit('message_status_update', { messageId, status: 'read' });
    } catch (err) {
      console.error('Error marking message as read:', err);
    }
  });
};

module.exports = messageHandler;
