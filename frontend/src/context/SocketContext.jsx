import React, {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import { io } from "socket.io-client";

const SocketContext = createContext(null);

export const SocketProvider = ({ children, token }) => {
  const [socket, setSocket] = useState(null);

  const authToken =
    token !== undefined
      ? token
      : localStorage.getItem("token");

  useEffect(() => {
    if (!authToken) {
      setSocket(null);
      return;
    }

    const connection = io(
      import.meta.env.VITE_SOCKET_URL || "http://localhost:5000",
      {
        auth: {
          token: authToken
        },
        transports: ["websocket", "polling"],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000
      }
    );

    connection.on("connect", () => {
      console.log("Socket connected:", connection.id);
    });

    connection.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason);
    });

    connection.on("connect_error", (error) => {
      console.error("Socket connection error:", error.message);
    });

    setSocket(connection);

    return () => {
      connection.disconnect();
    };
  }, [authToken]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  return useContext(SocketContext);
};