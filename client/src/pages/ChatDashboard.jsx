import { useState, useEffect } from "react";
import axios from "axios";

import Sidebar from "../components/Sidebar/Sidebar";
import ChatHeader from "../components/Chat/ChatHeader";
import MessageList from "../components/Chat/MessageList";
import MessageInput from "../components/Chat/MessageInput";
import CallModal from "../components/Call/CallModal";
import GroupInfoModal from "../components/GroupInfoModal/GroupInfoModal";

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
  const [showGroupInfo, setShowGroupInfo] =
  useState(false);
  const getSavedGroup = () => {
  try {
    return JSON.parse(
      localStorage.getItem("selectedGroup")
    );
  } catch {
    return null;
  }
};

const [selectedGroup, setSelectedGroup] =
  useState(getSavedGroup);
  const [messages, setMessages] = useState([]);
  const [incomingCall, setIncomingCall] = useState(null);
  const [callType, setCallType] = useState(null);
  const [isCaller, setIsCaller] = useState(false);
  const [callerId, setCallerId] = useState(null);
  const [acceptedCall, setAcceptedCall] =
  useState(null);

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
    console.log(
      "FULL INCOMING DATA =>",
      data
    );

    console.log(
      "FROM =>",
      data.from
    );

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

  // SAVE GROUP
useEffect(() => {
  if (selectedGroup) {
    localStorage.setItem(
      "selectedGroup",
      JSON.stringify(selectedGroup)
    );
  }
}, [selectedGroup]);

  // FETCH MESSAGES
  useEffect(() => {
  if (selectedUser?._id) {
    fetchMessages();
  }

  if (selectedGroup?._id) {
    fetchGroupMessages();
  }
}, [selectedUser, selectedGroup]);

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

  useEffect(() => {
  if (selectedGroup?._id) {
    socket.emit(
      "join-group",
      selectedGroup._id
    );
  }
}, [selectedGroup]);
  const fetchGroupMessages = async () => {
  try {
    const res = await axios.get(
      `${API_URL}/api/messages/group/${selectedGroup._id}`,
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
useEffect(() => {
  socket.on(
    "receive-group-message",
    (message) => {
      setMessages((prev) => {

        const exists = prev.some(
          (msg) => msg._id === message._id
        );

        if (exists) return prev;

        return [...prev, message];
      });
    }
  );

  return () => {
    socket.off(
      "receive-group-message"
    );
  };
}, []);
 const acceptCall = () => {
  setAcceptedCall(incomingCall);

  setIsCaller(false);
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
  selectedGroup={selectedGroup}
  setSelectedGroup={setSelectedGroup}
/>

      <div className="chat-area">
<ChatHeader
  selectedUser={selectedUser}
  selectedGroup={selectedGroup}
  socket={socket}
  setCallType={setCallType}
  setIsCaller={setIsCaller}
  openGroupInfo={() =>
    setShowGroupInfo(true)
  }
/>
  <MessageList messages={messages} />

  <MessageInput
  selectedUser={selectedUser}
  selectedGroup={selectedGroup}
  setMessages={setMessages}
/>

  {callType && (
  <>
    {console.log("CALL MODAL RENDER", callType)}

    <CallModal
  callType={callType}
  setCallType={setCallType}
  socket={socket}
  selectedUser={selectedUser}
  incomingCall={
    isCaller
      ? incomingCall
      : acceptedCall
  }
  currentUser={currentUser}
  isCaller={isCaller}
  callerId={callerId}
/>
  </>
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
            {showGroupInfo && selectedGroup && (
        <GroupInfoModal
          selectedGroup={selectedGroup}
          onClose={() =>
            setShowGroupInfo(false)
          }
        />
      )}
    </div>
  );
}

export default ChatDashboard;