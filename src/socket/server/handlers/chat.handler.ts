import type { Server, Socket } from 'socket.io';
import type { ClientToServerEvents, ServerToClientEvents } from '../../../types/socket.js';
import { prisma } from '../../../lib/prisma.js';

type IoServer = Server<ClientToServerEvents, ServerToClientEvents>;
type IoSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

export function registerChatHandlers(io: IoServer, socket: IoSocket) {
  const userId = (socket.data as { userId: string }).userId;
  const displayName = (socket.data as { displayName: string }).displayName;

  socket.on('chat:send', async ({ roomId, text }) => {
    if (!text.trim()) return;

    try {
      // Find which team this user belongs to in this room
      const member = await prisma.teamMember.findFirst({
        where: { userId, team: { roomId } },
      });

      if (!member) {
        socket.emit('error', { message: 'ჩატში წერისთვის გუნდში უნდა იყოთ' });
        return;
      }

      // Save message to DB
      const message = await prisma.message.create({
        data: {
          teamId: member.teamId,
          userId,
          text: text.trim(),
        },
      });

      // Broadcast only to the team
      io.to(`room:${roomId}:team:${member.teamId}`).emit('chat:message', {
        id: message.id,
        userId,
        displayName,
        teamId: member.teamId,
        text: message.text,
        createdAt: message.createdAt.toISOString(),
      });
    } catch {
      socket.emit('error', { message: 'მესიჯის გაგზავნა ვერ მოხერხდა' });
    }
  });
}
