import type { Server } from 'socket.io';
import type { ClientToServerEvents, ServerToClientEvents } from '../../../types/socket.js';
import { TIMER_DURATION } from '../../../lib/constants.js';
import { getActiveRoom, clearTimer } from '../state/room-state.js';

type IoServer = Server<ClientToServerEvents, ServerToClientEvents>;

export function startTimer(io: IoServer, roomId: string, onExpired: () => void): void {
  const state = getActiveRoom(roomId);
  if (!state) return;

  // Clear any existing timer
  clearTimer(roomId);

  state.secondsLeft = TIMER_DURATION;

  state.timerInterval = setInterval(() => {
    state.secondsLeft--;

    io.to(`room:${roomId}`).emit('game:timer-tick', {
      secondsLeft: state.secondsLeft,
    });

    if (state.secondsLeft <= 0) {
      clearTimer(roomId);
      io.to(`room:${roomId}`).emit('game:timer-expired');
      onExpired();
    }
  }, 1000);
}
