import "./MessageList.css";

function MessageList({ messages }) {
  const currentUser = JSON.parse(
    localStorage.getItem("user")
  );

  return (
    <div className="message-list">
      {messages.map((msg, i) => {
        const senderId =
          typeof msg.sender === "object"
            ? msg.sender._id
            : msg.sender;

        const isMe =
          senderId === currentUser._id;

        return (
          <div
            key={i}
            className={`message ${
              isMe ? "right" : "left"
            }`}
          >
            {/* IMAGE */}
            {msg.fileType?.startsWith(
              "image"
            ) && (
              <img
                src={`http://localhost:5000${msg.file}`}
                alt=""
                className="chat-image"
              />
            )}

            {/* VIDEO */}
            {msg.fileType?.startsWith(
              "video"
            ) && (
              <video
                controls
                className="chat-video"
              >
                <source
                  src={`http://localhost:5000${msg.file}`}
                />
              </video>
            )}

            {/* PDF / FILE */}
            {msg.file &&
              !msg.fileType?.startsWith(
                "image"
              ) &&
              !msg.fileType?.startsWith(
                "video"
              ) && (
                <a
                  href={`http://localhost:5000${msg.file}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  📄 Open File
                </a>
              )}

            {/* TEXT */}
            {msg.text && (
              <div>{msg.text}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default MessageList;