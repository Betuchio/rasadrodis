export interface RoomGameState {
  roomId: string;
  gameId: string;
  currentQuestionIndex: number;
  questions: { id: string; gameQuestionId: string; text: string; answer: string }[];
  timerInterval: ReturnType<typeof setInterval> | null;
  secondsLeft: number;
  submittedTeams: Set<string>;
  scores: Map<string, number>;
  teamNames: Map<string, string>;
}

const activeRooms = new Map<string, RoomGameState>();

export function getActiveRoom(roomId: string): RoomGameState | undefined {
  return activeRooms.get(roomId);
}

export function setActiveRoom(roomId: string, state: RoomGameState): void {
  activeRooms.set(roomId, state);
}

export function deleteActiveRoom(roomId: string): void {
  const room = activeRooms.get(roomId);
  if (room?.timerInterval) {
    clearInterval(room.timerInterval);
  }
  activeRooms.delete(roomId);
}

export function clearTimer(roomId: string): void {
  const room = activeRooms.get(roomId);
  if (room?.timerInterval) {
    clearInterval(room.timerInterval);
    room.timerInterval = null;
  }
}
