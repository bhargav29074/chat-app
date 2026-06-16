import "./Chat.css";
import { FaPhone, FaVideo } from "react-icons/fa";

function ChatHeader({
  selectedUser,
  socket,
  setCallType,
}) {
  const startVoiceCall = () => {
  if (!selectedUser) return;

  setCallType("audio");

  socket.emit("call-user", {
    to: selectedUser._id,
    type: "audio",
  });
};

  const startVideoCall = () => {
    if (!selectedUser) return;

    socket.emit("call-user", {
      to: selectedUser._id,
      type: "video",
    });

    console.log(
      "Video Call Request Sent"
    );
  };

  return (
    <div className="chat-header">
      <div className="header-left">
        <h3>
          {selectedUser?.name ||
            "Select User"}
        </h3>

        <p>
          {selectedUser
            ? "🟢 Online"
            : "Choose a chat"}
        </p>
      </div>

      {selectedUser && (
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