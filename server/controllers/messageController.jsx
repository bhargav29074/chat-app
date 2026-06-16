const Message = require("../models/Message");

// SEND MESSAGE
const sendMessage = async (req, res) => {
  try {
    const { receiverId, text } = req.body;

    if (!receiverId || !text) {
      return res.status(400).json({
        message: "receiverId and text are required",
      });
    }

    const message = await Message.create({
      senderId: req.user._id,
      receiverId,
      text,
    });

    res.status(201).json(message);
  } catch (error) {
    console.log("SEND MESSAGE ERROR:", error);
    res.status(500).json({
      message: "Server Error",
      error: error.message,
    });
  }
};

// GET MESSAGES BETWEEN 2 USERS
const getMessages = async (req, res) => {
  try {
    const { userId } = req.params;

    const messages = await Message.find({
      $or: [
        { senderId: req.user._id, receiverId: userId },
        { senderId: userId, receiverId: req.user._id },
      ],
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    console.log("GET MESSAGE ERROR:", error);
    res.status(500).json({
      message: "Server Error",
      error: error.message,
    });
  }
};

module.exports = {
  sendMessage,
  getMessages,
};