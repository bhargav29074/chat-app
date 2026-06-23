import { useState, useRef } from "react";
import axios from "axios";
import socket from "../../socket";
import { API_URL } from "../../config";
import "./MessageList.css";
import { FaPaperclip } from "react-icons/fa";


function MessageInput({
  selectedUser,
  selectedGroup,
  setMessages,
}) {
  const [message, setMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [showAttachMenu, setShowAttachMenu] =
  useState(false);
  const [showMenu, setShowMenu] = useState(false);

const fileRef = useRef();
  const token = localStorage.getItem("token");

  const sendMessage = async () => {
  if (!message.trim() && !selectedFile) return;

  try {
    let uploadedFile = "";
let uploadedFileType = "";

if (selectedFile) {
  const formData = new FormData();

  formData.append(
    "file",
    selectedFile
  );

  const uploadRes =
    await axios.post(
      `${API_URL}/api/messages/upload`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type":
            "multipart/form-data",
        },
      }
    );

  uploadedFile =
    uploadRes.data.file;

  uploadedFileType =
    uploadRes.data.fileType;
}
    let res;

    // GROUP MESSAGE
    if (selectedGroup?._id) {
      res = await axios.post(
        `${API_URL}/api/messages/group`,
        {
  groupId: selectedGroup._id,
  text: message.trim(),
  file: uploadedFile,
  fileType: uploadedFileType,
},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    }

    // PRIVATE MESSAGE
    else if (selectedUser?._id) {
      res = await axios.post(
        `${API_URL}/api/messages`,
        {
  receiver: selectedUser._id,
  text: message.trim(),
  file: uploadedFile,
  fileType: uploadedFileType,
},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
    }

    if (res) {

  // GROUP SOCKET
  if (selectedGroup?._id) {
    socket.emit(
      "group-message",
      res.data
    );
  }

  setMessages((prev) => [
    ...prev,
    res.data,
  ]);

  setMessage("");
  setSelectedFile(null);
}
  } catch (error) {
    console.log(
      "SEND ERROR =>",
      error.response?.data ||
        error.message
    );
  }
};

  return (
    <div className="message-input">
    <input
  type="file"
  ref={fileRef}
  style={{ display: "none" }}
  onChange={(e) =>
    setSelectedFile(
      e.target.files[0]
    )
  }
/>
      <input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type message..."
        onKeyDown={(e) => e.key === "Enter" && sendMessage()}
      />
<button
  type="button"
  onClick={() =>
    setShowMenu(!showMenu)
  }
>
  <FaPaperclip />
</button>
{showMenu && (
  <div className="attach-menu">

    <div
      className="attach-item"
      onClick={() =>
        fileRef.current.click()
      }
    >
      📷 Photo & Video
    </div>

    <div
      className="attach-item"
      onClick={() =>
        fileRef.current.click()
      }
    >
      📄 Document
    </div>

    <div
      className="attach-item"
      onClick={() =>
        fileRef.current.click()
      }
    >
      🎵 Audio
    </div>

  </div>
)}
      <button onClick={sendMessage}>Send</button>
    </div>
  );
}

export default MessageInput;