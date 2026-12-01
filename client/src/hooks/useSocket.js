import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { connectSocket, disconnectSocket, getSocket, updateSocketToken } from "@/services/socket";

export function useSocket() {
  const { isAuthenticated, accessToken } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [socketError, setSocketError] = useState(null);
  const prevTokenRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      disconnectSocket();
      setIsConnected(false);
      setSocketError(null);
      prevTokenRef.current = null;
      return undefined;
    }

    if (prevTokenRef.current && prevTokenRef.current !== accessToken) {
      updateSocketToken(accessToken);
      prevTokenRef.current = accessToken;
    }

    const s = connectSocket(accessToken);
    prevTokenRef.current = accessToken;
    if (!s) return undefined;

    setIsConnected(s.connected);

    const onConnect = () => {
      setIsConnected(true);
      setSocketError(null);
    };
    const onDisconnect = () => {
      setIsConnected(false);
    };
    const onConnectError = (err) => {
      setIsConnected(false);
      setSocketError(err?.message || "Real-time connection error");
    };

    s.on("connect", onConnect);
    s.on("disconnect", onDisconnect);
    s.on("connect_error", onConnectError);

    return () => {
      s.off("connect", onConnect);
      s.off("disconnect", onDisconnect);
      s.off("connect_error", onConnectError);
    };
  }, [isAuthenticated, accessToken]);

  return {
    socket: getSocket(),
    isConnected,
    socketError,
  };
}

export default useSocket;
