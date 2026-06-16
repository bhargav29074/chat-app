const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const messageRoutes = require("./routes/messageRoutes");

const http = require("http");
const { Server } = require("socket.io");

dotenv.config();

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);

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
 socket.on("call-user", ({ to, type }) => {
  const receiverSocket = onlineUsers[to];

  if (receiverSocket) {
    io.to(receiverSocket).emit(
      "incoming-call",
      {
        type,
      }
    );
  }
});
  // Answer Call
  socket.on("answer-call", ({ to, answer }) => {
    const receiverSocket = onlineUsers[to];

    if (receiverSocket) {
      io.to(receiverSocket).emit("call-answered", {
        answer,
      });
    }
  });

  // End Call
  socket.on("end-call", ({ to }) => {
    const receiverSocket = onlineUsers[to];

    if (receiverSocket) {
      io.to(receiverSocket).emit("call-ended");
    }
  });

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