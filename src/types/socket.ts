import type { Room, Player, Team } from './room';
import type { Answer, Score, Question } from './game';

export interface ChatMessage {
  id: string;
  userId: string;
  displayName: string;
  teamId: string;
  text: string;
  createdAt: string;
}

export interface ClientToServerEvents {
  'room:join': (data: { roomId: string }) => void;
  'room:leave': (data: { roomId: string }) => void;
  'team:join': (data: { roomId: string; teamId: string }) => void;
  'team:leave': (data: { roomId: string; teamId: string }) => void;
  'team:set-captain': (data: { roomId: string; teamId: string; userId: string }) => void;
  'game:start': (data: { roomId: string }) => void;
  'game:next-question': (data: { roomId: string }) => void;
  'game:submit-answer': (data: { roomId: string; text: string }) => void;
  'game:judge-answer': (data: { roomId: string; answerId: string; isCorrect: boolean }) => void;
  'chat:send': (data: { roomId: string; text: string }) => void;
}

export interface ServerToClientEvents {
  'room:state': (data: Room) => void;
  'room:player-joined': (data: Player) => void;
  'room:player-left': (data: { userId: string }) => void;
  'team:updated': (data: Team) => void;
  'game:started': (data: { gameId: string }) => void;
  'game:question': (data: Question) => void;
  'game:timer-tick': (data: { secondsLeft: number }) => void;
  'game:timer-expired': () => void;
  'game:answer-submitted': (data: { teamId: string; teamName: string }) => void;
  'game:answers-reveal': (data: { answers: Answer[] }) => void;
  'game:answer-judged': (data: { answerId: string; teamId: string; isCorrect: boolean; correctAnswer: string }) => void;
  'game:scores': (data: Score[]) => void;
  'game:over': (data: { finalScores: Score[] }) => void;
  'chat:message': (data: ChatMessage) => void;
  'error': (data: { message: string }) => void;
}
