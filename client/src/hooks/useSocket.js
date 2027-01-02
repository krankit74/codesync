import { useState, useEffect } from "react";
import { socket } from "../services/socket";

function useSocket(roomId) {
  const [status, setStatus] = useState("connecting");
  const [roomStatus, setRoomStatus] = useState("not joined");

  useEffect(() => {
    let active = true;
    let joinAttempt = 0;

    function onConnect() {
      setStatus("connected");
      setRoomStatus("joining");

      const attempt = ++joinAttempt;

      socket.timeout(5000).emit(
        "room:join",
        roomId,
        (error, response) => {
          if (!active || attempt !== joinAttempt) return;

          if (error) {
            setRoomStatus("join timeout");
            return;
          }

          if (!response?.success) {
            setRoomStatus(
              response?.message || "join failed"
            );
            return;
          }

          setRoomStatus("joined");

          console.log("Joined room:", response.roomId);
        }
      );
    }

    function onDisconnect() {
      joinAttempt++;
      setStatus("disconnected");
      setRoomStatus("not joined");
    }

    function onConnectError() {
      setStatus("connection error");
      setRoomStatus("not joined");
    }

    function onWelcome(data) {
      console.log(data.message);
    }

    function onRoomNotice(data) {
      console.log("Room event:", data);
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("server:welcome", onWelcome);
    socket.on("room:notice", onRoomNotice);

    if (socket.connected) {
      onConnect();
    } else {
      socket.connect();
    }

    return () => {
      active = false;

      if (socket.connected) {
        socket.emit("room:leave");
      }

      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
      socket.off("server:welcome", onWelcome);
      socket.off("room:notice", onRoomNotice);

      socket.disconnect();
    };
  }, [roomId]);

  return { socket, status, roomStatus };
}

export default useSocket;