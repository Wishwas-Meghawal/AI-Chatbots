import { io } from "socket.io-client";
import { API_URL } from "@/lib/constants";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || API_URL.replace(/\/api\/?$/, "");

let socketInstance = null;

export const connectSocket = (token) => {
  if (!token) {
    disconnectSocket();
    return null;
  }

  if (socketInstance) {
    socketInstance.auth = { token };
    if (!socketInstance.connected) {
      socketInstance.connect();
    }
    return socketInstance;
  }

  socketInstance = io(SOCKET_URL, {
    auth: { token },
    withCredentials: true,
    autoConnect: true,
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: 8,
    reconnectionDelay: 1000,
  });

  return socketInstance;
};

export const updateSocketToken = (newToken) => {
  if (socketInstance) {
    socketInstance.auth = { token: newToken };
    if (socketInstance.connected) {
      socketInstance.disconnect().connect();
    }
  }
};

export const disconnectSocket = () => {
  if (socketInstance) {
    socketInstance.removeAllListeners();
    socketInstance.disconnect();
    socketInstance = null;
  }
};

export const getSocket = () => socketInstance;

export default {
  connectSocket,
  updateSocketToken,
  disconnectSocket,
  getSocket,
};
