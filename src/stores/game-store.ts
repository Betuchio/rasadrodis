'use client';

import { create } from 'zustand';
import type { GamePhase, Question, Answer, Score } from '../types/game';

interface GameStore {
  gameId: string | null;
  phase: GamePhase;
  currentQuestion: Question | null;
  totalQuestions: number;
  secondsLeft: number;
  answers: Answer[];
  scores: Score[];
  submittedTeams: string[];

  setGameId: (id: string) => void;
  setPhase: (phase: GamePhase) => void;
  setCurrentQuestion: (question: Question) => void;
  setTotalQuestions: (total: number) => void;
  setSecondsLeft: (seconds: number) => void;
  addSubmittedTeam: (teamId: string) => void;
  setAnswers: (answers: Answer[]) => void;
  updateAnswer: (answerId: string, isCorrect: boolean) => void;
  setScores: (scores: Score[]) => void;
  resetRound: () => void;
  reset: () => void;
}

export const useGameStore = create<GameStore>((set) => ({
  gameId: null,
  phase: 'LOBBY',
  currentQuestion: null,
  totalQuestions: 0,
  secondsLeft: 60,
  answers: [],
  scores: [],
  submittedTeams: [],

  setGameId: (gameId) => set({ gameId }),
  setPhase: (phase) => set({ phase }),
  setCurrentQuestion: (question) => set({ currentQuestion: question }),
  setTotalQuestions: (total) => set({ totalQuestions: total }),
  setSecondsLeft: (seconds) => set({ secondsLeft: seconds }),
  addSubmittedTeam: (teamId) =>
    set((state) => ({
      submittedTeams: [...state.submittedTeams, teamId],
    })),
  setAnswers: (answers) => set({ answers }),
  updateAnswer: (answerId, isCorrect) =>
    set((state) => ({
      answers: state.answers.map((a) => (a.id === answerId ? { ...a, isCorrect } : a)),
    })),
  setScores: (scores) => set({ scores }),
  resetRound: () => set({ submittedTeams: [], answers: [], secondsLeft: 60 }),
  reset: () =>
    set({
      gameId: null,
      phase: 'LOBBY',
      currentQuestion: null,
      totalQuestions: 0,
      secondsLeft: 60,
      answers: [],
      scores: [],
      submittedTeams: [],
    }),
}));
