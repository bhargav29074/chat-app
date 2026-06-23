const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const messageRoutes = require("./routes/messageRoutes");
const groupRoutes = require("./routes/groupRoutes");

const http = require("http");
const { Server } = require("socket.io");

dotenv.config();

connectDB();

const app = express();

app.use(cors());
app.use(express.json());
app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "uploads")
  )
);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/groups", groupRoutes);

app.get("/", (req, res) => {
  res.send("Backend Running...");
});

// Create HTTP Server
const server = http.createServer(app);

// Socket.io
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

// Store online users
const onlineUsers = {};

io.on("connection", (socket) => {
  console.log("User Connected:", socket.id);

  // Register User
  socket.on("register", (userId) => {
    onlineUsers[userId] = socket.id;

    console.log("Online Users:", onlineUsers);
  });

  // Call User
 socket.on(
  "call-user",
  ({ to, from, type, signalData }) => {

    console.log("🔥 CALL USER EVENT");

    console.log({
      to,
      from,
      type,
      signalData,
    });

    const receiverSocket =
      onlineUsers[to];

    if (receiverSocket) {
      io.to(receiverSocket).emit(
        "incoming-call",
        {
          from,
          type,
          signalData,
        }
      );
    }
  }
);
  // Answer Call
  socket.on(
  "answer-call",
  ({ to, signal }) => {
    const receiverSocket =
      onlineUsers[to];

    if (receiverSocket) {
      io.to(receiverSocket).emit(
        "call-accepted",
        signal
      );
    }
  }
);

// Peer Signal Exchange
socket.on(
  "peer-signal",
  ({ to, signal }) => {
    const receiverSocket =
      onlineUsers[to];

    if (receiverSocket) {
      io.to(receiverSocket).emit(
        "peer-signal",
        signal
      );
    }
  }
);


  // End Call
  socket.on("end-call", ({ to }) => {
    const receiverSocket = onlineUsers[to];

    if (receiverSocket) {
      io.to(receiverSocket).emit("call-ended");
    }
  });

  // ======================
  // GROUP CHAT
  // ======================

  socket.on("join-group", (groupId) => {
    socket.join(groupId);

    console.log(
      `Socket ${socket.id} joined group ${groupId}`
    );
  });

 socket.on(
  "group-message",
  (messageData) => {
    io.to(messageData.group).emit(
      "receive-group-message",
      messageData
    );
  }
);


  socket.on("disconnect", () => {
    console.log("User Disconnected:", socket.id);

    for (const userId in onlineUsers) {
      if (onlineUsers[userId] === socket.id) {
        delete onlineUsers[userId];
        break;
      }
    }
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});