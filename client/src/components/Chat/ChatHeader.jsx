import "./Chat.css";
import { FaPhone, FaVideo } from "react-icons/fa";
import { FaUsersCog } from "react-icons/fa";

function ChatHeader({
  selectedUser,
  selectedGroup,
  socket,
  setCallType,
  setIsCaller,
  openGroupInfo,
}) {

  const currentUser = JSON.parse(
  localStorage.getItem("user")
);
  const startVoiceCall = () => {
  if (!selectedUser) return;

  console.log("VOICE CALL CLICK");

  setIsCaller(true);
  setCallType("audio");

  socket.emit("call-user", {
  to: selectedUser._id,
  from: currentUser._id,
  type: "audio",
});
};

const startVideoCall = () => {
  if (!selectedUser) return;

  setIsCaller(true);
  setCallType("video");

  socket.emit("call-user", {
    to: selectedUser._id,
    from: currentUser._id,
    type: "video",
  });
};
  return (
    <div className="chat-header">
      <div className="header-left">
        <h3
  onClick={() => {
    if (selectedGroup) {
      openGroupInfo();
    }
  }}
  style={{
    cursor: selectedGroup
      ? "pointer"
      : "default",
  }}
>
  {selectedGroup
    ? `👥 ${selectedGroup.name}`
    : selectedUser?.name ||
      "Select User"}
</h3>

        <p>
  {selectedGroup
    ? "Group Chat"
    : selectedUser
    ? "🟢 Online"
    : "Choose a chat"}
</p>
      </div>

      {selectedUser && !selectedGroup && (
        <div className="header-actions">
          <button
            className="call-btn"
            onClick={startVoiceCall}
          >
            <FaPhone />
          </button>

          <button
            className="video-btn"
            onClick={startVideoCall}
          >
            <FaVideo />
          </button>
        </div>
      )}
    </div>
  );
}

export default ChatHeader;