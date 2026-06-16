import { useState, useEffect } from "react";
import axios from "axios";

import Sidebar from "../components/Sidebar/Sidebar";
import ChatHeader from "../components/Chat/ChatHeader";
import MessageList from "../components/Chat/MessageList";
import MessageInput from "../components/Chat/MessageInput";
import CallModal from "../components/Call/CallModal";

import "./ChatDashboard.css";
import { API_URL } from "../config";

import socket from "../socket";

// GET SAVED USER
const getSavedUser = () => {
  try {
    return JSON.parse(localStorage.getItem("selectedUser"));
  } catch {
    return null;
  }
};

function ChatDashboard() {
  const [selectedUser, setSelectedUser] = useState(getSavedUser);
  const [messages, setMessages] = useState([]);
  const [incomingCall, setIncomingCall] = useState(null);
  const [callType, setCallType] = useState(null);

  const token = localStorage.getItem("token");

  const currentUser = JSON.parse(
    localStorage.getItem("user")
  );

  // REGISTER SOCKET
  useEffect(() => {
    if (currentUser?._id) {
      socket.emit("register", currentUser._id);

      console.log(
        "Socket Registered:",
        currentUser._id
      );
    }
  }, []);

  // LISTEN FOR INCOMING CALL
  useEffect(() => {
    socket.on("incoming-call", (data) => {
      console.log("Incoming Call:", data);

      setIncomingCall(data);
    });

    return () => {
      socket.off("incoming-call");
    };
  }, []);

  // SAVE USER
  useEffect(() => {
    if (selectedUser) {
      localStorage.setItem(
        "selectedUser",
        JSON.stringify(selectedUser)
      );
    }
  }, [selectedUser]);

  // FETCH MESSAGES
  useEffect(() => {
    if (selectedUser?._id) {
      fetchMessages();
    }
  }, [selectedUser]);

  const fetchMessages = async () => {
    try {
      const res = await axios.get(
        `${API_URL}/api/messages/${selectedUser._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessages(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const acceptCall = () => {
  setCallType(incomingCall.type);
  setIncomingCall(null);
};

  const rejectCall = () => {
  setIncomingCall(null);
};

  return (
    <div className="dashboard">
      <Sidebar
        selectedUser={selectedUser}
        setSelectedUser={setSelectedUser}
      />

      <div className="chat-area">
<ChatHeader
  selectedUser={selectedUser}
  socket={socket}
  setCallType={setCallType}
/>
  <MessageList messages={messages} />

  <MessageInput
    selectedUser={selectedUser}
    setMessages={setMessages}
  />

  {callType && (
  <CallModal
    callType={callType}
    setCallType={setCallType}
  />
)}
</div>

      {incomingCall && (
        <div className="incoming-call">
          <h2>📞 Incoming Call</h2>

          <p>
            Call Type :
            {incomingCall.type}
          </p>

          <button
            onClick={acceptCall}
          >
            Accept
          </button>

          <button
            onClick={rejectCall}
          >
            Reject
          </button>
        </div>
      )}
    </div>
  );
}

export default ChatDashboard;