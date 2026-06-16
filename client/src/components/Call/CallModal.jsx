import { useEffect, useState } from "react";
import "./CallModal.css";

function CallModal({
  callType,
  setCallType,
}) {
  useEffect(() => {
  alert("Call Modal Opened");
}, []);
 const [callStatus, setCallStatus] =
  useState("Connecting...");
  
  // useEffect(() => {
  //   startVoiceCall();

  //   return () => {
  //     stopCall();
  //   };
  // }, []);

  const startVoiceCall = async () => {
    try {
      const stream =
        await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: false,
        });

      window.localStream = stream;

      setCallStatus(
        "🎤 Microphone Connected"
      );

      console.log(
        "Mic Connected",
        stream
      );
    } catch (err) {
      console.log(err);

      setCallStatus(
        "❌ Microphone Permission Denied"
      );
    }
  };

  const stopCall = () => {
    if (window.localStream) {
      window.localStream
        .getTracks()
        .forEach((track) =>
          track.stop()
        );

      window.localStream = null;
    }
  };

  const endCall = () => {
    stopCall();
    setCallType(null);
  };

  return (
    <div className="call-overlay">
      <div className="call-box">

        <h2>
          📞 Voice Call
        </h2>

        <p>{callStatus}</p>

<button onClick={startVoiceCall}>
  Start Mic
</button>
        <button onClick={endCall}>
          End Call
        </button>

      </div>
    </div>
  );
}

export default CallModal;