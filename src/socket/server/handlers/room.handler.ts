import type { Server, Socket } from 'socket.io';
import type { ClientToServerEvents, ServerToClientEvents } from '../../../types/socket.js';
import { prisma } from '../../../lib/prisma.js';

type IoServer = Server<ClientToServerEvents, ServerToClientEvents>;
type IoSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

export function registerRoomHandlers(io: IoServer, socket: IoSocket) {
  const userId = (socket.data as { userId: string }).userId;
  const displayName = (socket.data as { displayName: string }).displayName;

  socket.on('room:join', async ({ roomId }) => {
    try {
      const room = await prisma.room.findUnique({
        where: { id: roomId },
        include: {
          teams: {
            include: {
              members: {
                include: { user: { select: { id: true, displayName: true, isGuest: true } } },
              },
            },
          },
          host: { select: { id: true, displayName: true, isGuest: true } },
        },
      });

      if (!room) {
        socket.emit('error', { message: 'ოთახი ვერ მოიძებნა' });
        return;
      }

      socket.join(`room:${roomId}`);
      socket.data.roomId = roomId;

      // Send full room state to the joining player
      socket.emit('room:state', {
        id: room.id,
        code: room.code,
        name: room.name,
        hostId: room.hostId,
        status: room.status,
        maxTeams: room.maxTeams,
        questionCount: room.questionCount,
        teams: room.teams.map((t) => ({
          id: t.id,
          name: t.name,
          members: t.members.map((m) => ({
            id: m.id,
            userId: m.user.id,
            displayName: m.user.displayName,
            isCaptain: m.isCaptain,
          })),
        })),
        players: [], // Players are derived from team members
      });

      // Notify others
      socket.to(`room:${roomId}`).emit('room:player-joined', {
        id: userId,
        displayName,
        isGuest: false,
      });
    } catch {
      socket.emit('error', { message: 'ოთახში შესვლა ვერ მოხერხდა' });
    }
  });

  socket.on('room:leave', ({ roomId }) => {
    socket.leave(`room:${roomId}`);
    socket.to(`room:${roomId}`).emit('room:player-left', { userId });
  });

  socket.on('team:join', async ({ roomId, teamId }) => {
    try {
      // Remove from any existing team in this room first
      await prisma.teamMember.deleteMany({
        where: { userId, team: { roomId } },
      });

      // Join new team
      const member = await prisma.teamMember.create({
        data: { teamId, userId },
        include: {
          team: {
            include: {
              members: {
                include: { user: { select: { id: true, displayName: true, isGuest: true } } },
              },
            },
          },
        },
      });

      // Join team's socket room for private chat
      socket.join(`room:${roomId}:team:${teamId}`);

      // Broadcast updated team to room
      io.to(`room:${roomId}`).emit('team:updated', {
        id: member.team.id,
        name: member.team.name,
        members: member.team.members.map((m) => ({
          id: m.id,
          userId: m.user.id,
          displayName: m.user.displayName,
          isCaptain: m.isCaptain,
        })),
      });
    } catch {
      socket.emit('error', { message: 'გუნდში გაწევრიანება ვერ მოხერხდა' });
    }
  });

  socket.on('team:leave', async ({ roomId, teamId }) => {
    try {
      await prisma.teamMember.deleteMany({
        where: { teamId, userId },
      });

      socket.leave(`room:${roomId}:team:${teamId}`);

      const team = await prisma.team.findUnique({
        where: { id: teamId },
        include: {
          members: {
            include: { user: { select: { id: true, displayName: true, isGuest: true } } },
          },
        },
      });

      if (team) {
        io.to(`room:${roomId}`).emit('team:updated', {
          id: team.id,
          name: team.name,
          members: team.members.map((m) => ({
            id: m.id,
            userId: m.user.id,
            displayName: m.user.displayName,
            isCaptain: m.isCaptain,
          })),
        });
      }
    } catch {
      socket.emit('error', { message: 'გუნდიდან გასვლა ვერ მოხერხდა' });
    }
  });

  socket.on('team:set-captain', async ({ roomId, teamId, userId: targetUserId }) => {
    try {
      // Check if requester is the host
      const room = await prisma.room.findUnique({ where: { id: roomId } });
      if (!room || room.hostId !== userId) {
        socket.emit('error', { message: 'მხოლოდ ჰოსტს შეუძლია კაპიტნის დანიშვნა' });
        return;
      }

      // Remove captain from all team members
      await prisma.teamMember.updateMany({
        where: { teamId },
        data: { isCaptain: false },
      });

      // Set new captain
      await prisma.teamMember.update({
        where: { teamId_userId: { teamId, userId: targetUserId } },
        data: { isCaptain: true },
      });

      const team = await prisma.team.findUnique({
        where: { id: teamId },
        include: {
          members: {
            include: { user: { select: { id: true, displayName: true, isGuest: true } } },
          },
        },
      });

      if (team) {
        io.to(`room:${roomId}`).emit('team:updated', {
          id: team.id,
          name: team.name,
          members: team.members.map((m) => ({
            id: m.id,
            userId: m.user.id,
            displayName: m.user.displayName,
            isCaptain: m.isCaptain,
          })),
        });
      }
    } catch {
      socket.emit('error', { message: 'კაპიტნის დანიშვნა ვერ მოხერხდა' });
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    const roomId = socket.data.roomId as string | undefined;
    if (roomId) {
      socket.to(`room:${roomId}`).emit('room:player-left', { userId });
    }
  });
}
