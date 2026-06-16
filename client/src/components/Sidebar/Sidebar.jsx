import { useEffect, useState } from "react";
import axios from "axios";

import {
  FaComments,
  FaUsers,
  FaPlus,
} from "react-icons/fa";

import "./Sidebar.css";
import { API_URL } from "../../config";

function Sidebar({ selectedUser, setSelectedUser }) {
  const [users, setUsers] = useState([]);

  let currentUser = null;

  try {
    currentUser = JSON.parse(localStorage.getItem("user"));
  } catch {
    currentUser = null;
  }

  useEffect(() => {
    fetchUsers();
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

      <div>
        {users.map((user) => (
          <div
            key={user._id}
            className={`menu-item ${
              selectedUser?._id === user._id ? "active" : ""
            }`}
            onClick={() => setSelectedUser(user)}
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