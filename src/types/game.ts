export type GamePhase = 'LOBBY' | 'QUESTION' | 'DISCUSSING' | 'JUDGING' | 'RESULTS' | 'GAME_OVER';

export interface Question {
  id: string;
  text: string;
  orderNum: number;
}

export interface Answer {
  id: string;
  teamId: string;
  teamName: string;
  text: string;
  isCorrect: boolean | null;
}

export interface Score {
  teamId: string;
  teamName: string;
  score: number;
}

export interface GameState {
  gameId: string | null;
  phase: GamePhase;
  currentQuestion: Question | null;
  totalQuestions: number;
  secondsLeft: number;
  answers: Answer[];
  scores: Score[];
  submittedTeams: string[];
}
