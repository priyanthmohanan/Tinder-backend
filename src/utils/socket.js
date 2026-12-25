const socket = require("socket.io");
const Chat  = require('../models/chat')
const initializeSocket = (server) => {
  const io = socket(server, {
    cors: {
      origin: "http://localhost:5173",
    },
  });

  io.on("connection", (socket) => {
    // Handle events
    socket.on("joinChat", ({ firstName, userId, targetUserId }) => {
      const roomId = [userId, targetUserId].sort().join("_");
      socket.join(roomId);
    });

    socket.on(
      "sendMessage",
      async ({ firstName, photoUrl, userId, targetUserId, text }) => {
        try {
          const roomId = [userId, targetUserId].sort().join("_");
            //TODO check if both are connections//
          let chat = await Chat.findOne({
            participants: { $all: [userId, targetUserId] }
          });

          if (!chat) {
            chat = new Chat({
              participants: [userId, targetUserId],
              messages: []
            })
          }
          chat.messages.push({
            senderId: userId,
            text,
          });

          await chat.save();

          io.to(roomId).emit("messageReceived", {
            firstName,
            photoUrl,
            userId,
            targetUserId,
            text,
            time: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          });
        } catch (err) {
          console.log(err);
        }
      }
    );

    socket.on("disconnect", () => { });
  });
};

module.exports = initializeSocket;
