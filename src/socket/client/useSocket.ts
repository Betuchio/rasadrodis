'use client';

import { useEffect, useRef } from 'react';
import { Socket } from 'socket.io-client';
import { getSocket, disconnectSocket } from './socket';
import type { ClientToServerEvents, ServerToClientEvents } from '../../types/socket';

type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

export function useSocket(userId: string | undefined, displayName: string | undefined) {
  const socketRef = useRef<TypedSocket | null>(null);

  useEffect(() => {
    if (!userId || !displayName) return;

    socketRef.current = getSocket(userId, displayName);

    return () => {
      disconnectSocket();
      socketRef.current = null;
    };
  }, [userId, displayName]);

  return socketRef.current;
}
