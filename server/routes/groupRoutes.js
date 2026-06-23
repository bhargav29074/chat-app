const express = require("express");

const {
  createGroup,
  getGroups,
  getGroupDetails,
  addMember,
  removeMember,
} = require("../controllers/groupController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// 📌 Group create + list
router.post("/", protect, createGroup);
router.get("/", protect, getGroups);

// 📌 Group details
router.get("/:id", protect, getGroupDetails);

// 📌 Add / Remove members
router.put("/add-member", protect, addMember);
router.put("/remove-member", protect, removeMember);

module.exports = router;