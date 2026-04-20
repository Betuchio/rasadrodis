import type { Server } from 'socket.io';
import type { ClientToServerEvents, ServerToClientEvents } from '../../types/socket.js';
import { registerRoomHandlers } from './handlers/room.handler.js';
import { registerGameHandlers } from './handlers/game.handler.js';
import { registerChatHandlers } from './handlers/chat.handler.js';

type IoServer = Server<ClientToServerEvents, ServerToClientEvents>;

export function setupSocketHandlers(io: IoServer) {
  io.use((socket, next) => {
    const userId = socket.handshake.auth.userId as string;
    const displayName = socket.handshake.auth.displayName as string;

    if (!userId || !displayName) {
      return next(new Error('ავტორიზაცია საჭიროა'));
    }

    socket.data.userId = userId;
    socket.data.displayName = displayName;
    next();
  });

  io.on('connection', (socket) => {
    console.log(`Player connected: ${socket.data.displayName} (${socket.data.userId})`);

    registerRoomHandlers(io, socket);
    registerGameHandlers(io, socket);
    registerChatHandlers(io, socket);

    socket.on('disconnect', () => {
      console.log(`Player disconnected: ${socket.data.displayName}`);
    });
  });
}
