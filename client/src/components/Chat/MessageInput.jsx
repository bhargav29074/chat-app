import { useState } from "react";
import axios from "axios";
import { API_URL } from "../../config";
import "./MessageList.css";

function MessageInput({ selectedUser, setMessages }) {
  const [message, setMessage] = useState("");
  const token = localStorage.getItem("token");

  const sendMessage = async () => {
    if (!message.trim()) return;
    if (!selectedUser?._id) return;

    try {
      const res = await axios.post(
        `${API_URL}/api/messages`,
        {
          receiver: selectedUser._id, // 👈 backend match
          text: message.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessages((prev) => [...prev, res.data]);
      setMessage("");
    } catch (error) {
      console.log("SEND ERROR =>", error.response?.data || error.message);
    }
  };

  return (
    <div className="message-input">
      <input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type message..."
        onKeyDown={(e) => e.key === "Enter" && sendMessage()}
      />

      <button onClick={sendMessage}>Send</button>
    </div>
  );
}

export default MessageInput;