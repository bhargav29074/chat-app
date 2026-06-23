import Peer from "simple-peer/simplepeer.min.js";
import { useEffect, useRef, useState } from "react";
import "./CallModal.css";

function CallModal({
  callType,
  setCallType,
  socket,
  selectedUser,
  incomingCall,
  isCaller,
}) {
  const peerRef = useRef(null);

  const [callStatus, setCallStatus] =
    useState("Connecting...");

  const remoteAudioRef = useRef(null);
  const localVideoRef = useRef(null);
const remoteVideoRef = useRef(null);
    const startedRef = useRef(false);


  const stopCall = () => {
    if (peerRef.current) {
      peerRef.current.destroy();
    }

    if (window.localStream) {
      window.localStream
        .getTracks()
        .forEach((track) =>
          track.stop()
        );
    }

    setCallType(null);
  };

  useEffect(() => {

  if (startedRef.current) return;

  startedRef.current = true;

  const startCall = async () => {
      try {
        const stream =
          await navigator.mediaDevices.getUserMedia({
  audio: true,
  video: callType === "video",
});

        window.localStream = stream;

        

if (
  callType === "video" &&
  localVideoRef.current
) {
  localVideoRef.current.srcObject =
    stream;
}

        // ===================
        // CALLER
        // ===================
        if (isCaller) {
          const peer = new Peer({
            initiator: true,
            trickle: false,
            stream,
          });

          peerRef.current = peer;

          peer.on("signal", (signal) => {
            console.log(
              "CALLER SIGNAL",
              signal
            );

            socket.emit("call-user", {
  to: selectedUser._id,
  from: JSON.parse(
    localStorage.getItem("user")
  )._id,
  type: callType,
  signalData: signal,
});
          });

          peer.on("stream", (remoteStream) => {
  console.log(
    "REMOTE STREAM RECEIVED"
  );

  if (callType === "video") {
    remoteVideoRef.current.srcObject =
      remoteStream;
  } else {
    remoteAudioRef.current.srcObject =
      remoteStream;
  }

  setCallStatus(
    "✅ Connected"
  );
});

          socket.on(
            "call-accepted",
            (signal) => {
              console.log(
                "CALL ACCEPTED"
              );

              peer.signal(signal);
            }
          );

          socket.on(
            "peer-signal",
            (signal) => {
              peer.signal(signal);
            }
          );
        }

        // ===================
        // RECEIVER
        // ===================
        else {
          const peer = new Peer({
            initiator: false,
            trickle: false,
            stream,
          });

          peerRef.current = peer;

          peer.on("signal", (signal) => {
            console.log(
              "RECEIVER SIGNAL"
            );

            socket.emit(
              "answer-call",
              {
                to: incomingCall.from,
                signal,
              }
            );
          });

         peer.on("stream", (remoteStream) => {
  console.log(
    "REMOTE STREAM RECEIVED"
  );

  if (callType === "video") {
    remoteVideoRef.current.srcObject =
      remoteStream;
  } else {
    remoteAudioRef.current.srcObject =
      remoteStream;
  }

  setCallStatus(
    "✅ Connected"
  );
});
          console.log(
    "INCOMING CALL =>",
    incomingCall
  );
          peer.signal(
            incomingCall.signalData
          );

          socket.on(
            "peer-signal",
            (signal) => {
              peer.signal(signal);
            }
          );
        }
      } catch (err) {
        console.log(err);

        setCallStatus(
          "❌ Mic Permission Denied"
        );
      }
    };

    startCall();

    return () => {
      socket.off("call-accepted");
      socket.off("peer-signal");

      if (peerRef.current) {
        peerRef.current.destroy();
      }

      if (window.localStream) {
        window.localStream
          .getTracks()
          .forEach((track) =>
            track.stop()
          );
      }
    };
  }, []);

  return (
    <div className="call-overlay">
      <div className="call-box">

        <h2>
  {callType === "video"
    ? "📹 Video Call"
    : "📞 Voice Call"}
</h2>

        <p>{callStatus}</p>

        <button
          onClick={stopCall}
        >
          End Call
        </button>

        {callType === "video" && (
  <div className="video-wrapper">

    <video
      ref={localVideoRef}
      autoPlay
      muted
      playsInline
      className="local-video"
    />

    <video
      ref={remoteVideoRef}
      autoPlay
      playsInline
      className="remote-video"
    />

  </div>
)}

<audio
  ref={remoteAudioRef}
  autoPlay
/>

        
      </div>
    </div>
  );
}

export default CallModal;