import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

// Determine socket URL (same origin as API, strip /api)
const SOCKET_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3300/api').replace(/\/api$/, '');

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);

  // Event listeners registry — components can subscribe
  const listenersRef = useRef({}); // event -> Set<callback>

  const subscribe = useCallback((event, callback) => {
    if (!listenersRef.current[event]) {
      listenersRef.current[event] = new Set();
    }
    listenersRef.current[event].add(callback);
    return () => {
      listenersRef.current[event]?.delete(callback);
    };
  }, []);

  // Connect when user logs in
  useEffect(() => {
    const userId = user?._id || user?.userId;
    if (!userId) {
      // Not logged in — disconnect
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setConnected(false);
      }
      return;
    }

    const socket = io(SOCKET_URL, {
      auth: { userId },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 2000,
    });

    socket.on('connect', () => {
      console.log('[SOCKET] Connected:', socket.id);
      setConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('[SOCKET] Disconnected');
      setConnected(false);
    });

    // Proxy all server events to registered listeners
    const proxyEvent = (event) => {
      socket.on(event, (data) => {
        const cbs = listenersRef.current[event];
        if (cbs) {
          for (const cb of cbs) cb(data);
        }
      });
    };

    proxyEvent('new_notification');
    proxyEvent('invite_status_changed');
    proxyEvent('activity_log');

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [user]);

  return (
    <SocketContext.Provider value={{ connected, subscribe }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
