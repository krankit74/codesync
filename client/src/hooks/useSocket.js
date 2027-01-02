import { useState, useEffect } from "react";
import { socket } from "../services/socket";

function useSocket() {
  const [status, setStatus] = useState("connecting");

  useEffect(() => {
    function onConnect() {
      setStatus("connected");
      console.log("Socket connected:", socket.id);
    }

    function onDisconnect() {
      setStatus("disconnected");
    }

    function onConnectError() {
      setStatus("connection error");
    }

    function onWelcome(data) {
      console.log(data.message);
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("server:welcome", onWelcome);

    socket.connect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
      socket.off("server:welcome", onWelcome);

      socket.disconnect();
    };
  }, []);

  return { socket, status };
}

export default useSocket;