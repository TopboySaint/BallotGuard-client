const { Server } = require("socket.io");
const { getElectionResults } = require('../controllers/voteController');

const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "http://localhost:5173",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    socket.on("joinElection", (electionId) => {
      socket.join(electionId);
      console.log(`Client ${socket.id} joined election ${electionId}`);
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  return io;
};

module.exports = initializeSocket;
