const Group = require("../models/Group");

// ===============================
// CREATE GROUP (existing assumed)
// ===============================
const createGroup = async (req, res) => {
  const { name, members } = req.body;

  const group = await Group.create({
    name,
    admin: req.user._id,
    members: [...members, req.user._id],
  });

  const fullGroup = await Group.findById(group._id)
    .populate("admin", "name email")
    .populate("members", "name email");

  res.status(201).json(fullGroup);
};

// ===============================
// GET ALL GROUPS
// ===============================
const getGroups = async (req, res) => {
  const groups = await Group.find({
    members: req.user._id,
  })
    .populate("admin", "name email")
    .populate("members", "name email");

  res.json(groups);
};

// ===============================
// GET SINGLE GROUP DETAILS
// ===============================
const getGroupDetails = async (req, res) => {
  const group = await Group.findById(req.params.id)
    .populate("admin", "name email")
    .populate("members", "name email");

  if (!group) {
    return res.status(404).json({ message: "Group not found" });
  }

  res.json(group);
};

// ===============================
// ADD MEMBER (ADMIN ONLY)
// ===============================
const addMember = async (req, res) => {
  const { groupId, userId } = req.body;

  const group = await Group.findById(groupId);

  if (!group) {
    return res.status(404).json({ message: "Group not found" });
  }

  // admin check
  if (group.admin.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Only admin can add members" });
  }

  // avoid duplicate
  if (!group.members.includes(userId)) {
    group.members.push(userId);
  }

  await group.save();

  const updatedGroup = await Group.findById(groupId)
    .populate("admin", "name email")
    .populate("members", "name email");

  res.json(updatedGroup);
};

// ===============================
// REMOVE MEMBER (ADMIN ONLY)
// ===============================
const removeMember = async (req, res) => {
  const { groupId, userId } = req.body;

  const group = await Group.findById(groupId);

  if (!group) {
    return res.status(404).json({ message: "Group not found" });
  }

  // admin check
  if (group.admin.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Only admin can remove members" });
  }

  // prevent removing admin
  if (group.admin.toString() === userId) {
    return res.status(400).json({ message: "Admin cannot be removed" });
  }

  group.members = group.members.filter(
    (m) => m.toString() !== userId
  );

  await group.save();

  const updatedGroup = await Group.findById(groupId)
    .populate("admin", "name email")
    .populate("members", "name email");

  res.json(updatedGroup);
};

// ===============================
// EXPORTS
// ===============================
module.exports = {
  createGroup,
  getGroups,
  getGroupDetails,
  addMember,
  removeMember,
};