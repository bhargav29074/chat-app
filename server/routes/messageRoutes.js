const express = require("express");
const Message = require("../models/Message");
const { protect } = require("../middleware/authMiddleware");
const multer = require("multer");

const router = express.Router();
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },

  filename: (req, file, cb) => {
    cb(
      null,
      Date.now() + "-" + file.originalname
    );
  },
});

const upload = multer({
  storage,
});
// FILE UPLOAD
router.post(
  "/upload",
  protect,
  upload.single("file"),
  async (req, res) => {
    try {
      res.json({
        file:
          "/uploads/" +
          req.file.filename,

        fileType:
          req.file.mimetype,
      });
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  }
);
// SEND MESSAGE
router.post("/", protect, async (req, res) => {
  try {
    const {
  receiver,
  text,
  file,
  fileType,
} = req.body;

    if (!receiver) {
  return res.status(400).json({
    message: "receiver required",
  });
}

if (!text && !file) {
  return res.status(400).json({
    message: "text or file required",
  });
}

    const message = await Message.create({
  sender: req.user._id,
  receiver,
  text,
  file,
  fileType,
});

    res.status(201).json(message);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
});
// SEND GROUP MESSAGE
router.post("/group", protect, async (req, res) => {
  try {
    const {
  groupId,
  text,
  file,
  fileType,
} = req.body;

    if (!groupId) {
  return res.status(400).json({
    message: "groupId required",
  });
}

if (!text && !file) {
  return res.status(400).json({
    message: "text or file required",
  });
}

    const message = await Message.create({
  sender: req.user._id,
  group: groupId,
  text,
  file,
  fileType,
});

    const populatedMessage =
      await Message.findById(message._id)
        .populate("sender", "name email");

    res.status(201).json(populatedMessage);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: error.message,
    });
  }
});
// GET GROUP MESSAGES
router.get(
  "/group/:groupId",
  protect,
  async (req, res) => {
    try {
      const messages =
        await Message.find({
          group: req.params.groupId,
        })
          .populate("sender", "name email")
          .sort({ createdAt: 1 });

      res.json(messages);
    } catch (error) {
      console.log(error);

      res.status(500).json({
        message: error.message,
      });
    }
  }
);
// GET MESSAGES
router.get("/:userId", protect, async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: req.params.userId },
        { sender: req.params.userId, receiver: req.user._id },
      ],
    })
      .populate("sender", "name email")
      .populate("receiver", "name email")
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;