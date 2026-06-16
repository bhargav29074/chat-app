import "./MessageList.css";

function MessageList({ messages }) {
  const currentUser = JSON.parse(localStorage.getItem("user"));

  return (
    <div className="message-list">
      {messages.map((msg, i) => {
        const senderId =
          typeof msg.sender === "object"
            ? msg.sender._id
            : msg.sender;

        const isMe = senderId === currentUser._id;

        return (
          <div
            key={i}
            className={`message ${isMe ? "right" : "left"}`}
          >
            {msg.text}
          </div>
        );
      })}
    </div>
  );
}

export default MessageList;