import { useEffect, useState } from "react";
import axios from "axios";

import {
  FaComments,
  FaUsers,
  FaPlus,
} from "react-icons/fa";

import "./Sidebar.css";
import { API_URL } from "../../config";

function Sidebar({
  selectedUser,
  setSelectedUser,
  selectedGroup,
  setSelectedGroup,
}) {
  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);

  let currentUser = null;

  try {
    currentUser = JSON.parse(localStorage.getItem("user"));
  } catch {
    currentUser = null;
  }

  useEffect(() => {
  fetchUsers();
  fetchGroups();
}, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get(
        `${API_URL}/api/users`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setUsers(res.data);
    } catch (error) {
      console.log(error);
    }
  };
  const fetchGroups = async () => {
  try {
    const res = await axios.get(
      `${API_URL}/api/groups`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    setGroups(res.data);
  } catch (error) {
    console.log(error);
  }
};

  return (
    <div className="sidebar">
      <div className="profile-section">
        <h2>{currentUser?.name || "User"}</h2>
        <p>🟢 Online</p>
      </div>

      <input
        type="text"
        placeholder="Search chats..."
        className="search-box"
      />

      <div className="menu">
        <div className="menu-item active">
          <FaComments />
          <span>Chats</span>
        </div>
      </div>
<hr />

<h4 style={{ padding: "10px 20px" }}>
  Groups
</h4>

{groups.map((group) => (
  <div
    key={group._id}
    className={`menu-item ${
      selectedGroup?._id === group._id
        ? "active"
        : ""
    }`}
    onClick={() => {
      setSelectedGroup(group);
      setSelectedUser(null);
    }}
  >
    👥 {group.name}
  </div>
))}

<hr />
      

      <div>
        {users.map((user) => (
          <div
            key={user._id}
            className={`menu-item ${
              selectedUser?._id === user._id ? "active" : ""
            }`}
            onClick={() => {
  setSelectedUser(user);
  setSelectedGroup(null);
}}
          >
            <FaUsers />
            <span>{user.name}</span>
          </div>
        ))}
      </div>

      <button className="new-chat-btn">
        <FaPlus />
        New Chat
      </button>
    </div>
  );
}

export default Sidebar;