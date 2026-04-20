'use client';

import { useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useSocket } from '@/socket/client/useSocket';
import { useRoomStore } from '@/stores/room-store';
import { useGameStore } from '@/stores/game-store';
import { useChatStore } from '@/stores/chat-store';
import { Lobby } from './lobby';
import { QuestionDisplay } from './question-display';
import { Timer } from './timer';
import { AnswerForm } from './answer-form';
import { ChatPanel } from './chat-panel';
import { Scoreboard } from './scoreboard';
import { GameOver } from './game-over';

interface GameRoomProps {
  roomId: string;
}

export function GameRoom({ roomId }: GameRoomProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const socket = useSocket(session?.user?.id, session?.user?.name || undefined);
  const room = useRoomStore((s) => s.room);
  const setRoom = useRoomStore((s) => s.setRoom);
  const updateTeam = useRoomStore((s) => s.updateTeam);
  const phase = useGameStore((s) => s.phase);

  const setupListeners = useCallback(() => {
    if (!socket) return;

    socket.on('room:state', (data) => {
      setRoom(data);
    });

    socket.on('room:player-joined', (player) => {
      useRoomStore.getState().addPlayer(player);
    });

    socket.on('room:player-left', ({ userId }) => {
      useRoomStore.getState().removePlayer(userId);
    });

    socket.on('team:updated', (team) => {
      updateTeam(team);
    });

    socket.on('game:started', ({ gameId }) => {
      useGameStore.getState().setGameId(gameId);
      useGameStore.getState().setPhase('QUESTION');
    });

    socket.on('game:question', (question) => {
      useGameStore.getState().resetRound();
      useGameStore.getState().setCurrentQuestion(question);
      useGameStore.getState().setPhase('DISCUSSING');
    });

    socket.on('game:timer-tick', ({ secondsLeft }) => {
      useGameStore.getState().setSecondsLeft(secondsLeft);
    });

    socket.on('game:timer-expired', () => {
      useGameStore.getState().setSecondsLeft(0);
      useGameStore.getState().setPhase('JUDGING');
    });

    socket.on('game:answer-submitted', ({ teamId }) => {
      useGameStore.getState().addSubmittedTeam(teamId);
    });

    socket.on('game:answers-reveal', ({ answers }) => {
      useGameStore.getState().setAnswers(answers);
      useGameStore.getState().setPhase('JUDGING');
    });

    socket.on('game:answer-judged', ({ answerId, isCorrect }) => {
      useGameStore.getState().updateAnswer(answerId, isCorrect);
    });

    socket.on('game:scores', (scores) => {
      useGameStore.getState().setScores(scores);
    });

    socket.on('game:over', ({ finalScores }) => {
      useGameStore.getState().setScores(finalScores);
      useGameStore.getState().setPhase('GAME_OVER');
    });

    socket.on('chat:message', (message) => {
      useChatStore.getState().addMessage(message);
    });

    socket.on('error', ({ message }) => {
      console.error('Socket error:', message);
      // Could show a toast notification here
    });
  }, [socket, setRoom, updateTeam]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
      return;
    }
  }, [status, router]);

  useEffect(() => {
    if (!socket) return;

    setupListeners();
    socket.emit('room:join', { roomId });

    return () => {
      socket.emit('room:leave', { roomId });
      socket.removeAllListeners();
      useRoomStore.getState().reset();
      useGameStore.getState().reset();
      useChatStore.getState().reset();
    };
  }, [socket, roomId, setupListeners]);

  if (status === 'loading' || !room) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="text-slate-400 text-lg">იტვირთება...</div>
      </div>
    );
  }

  const isHost = session?.user?.id === room.hostId;

  // Find current user's team
  const myTeam = room.teams.find((t) =>
    t.members.some((m) => m.userId === session?.user?.id)
  );
  const isCaptain = myTeam?.members.some(
    (m) => m.userId === session?.user?.id && m.isCaptain
  );

  if (phase === 'LOBBY') {
    return (
      <Lobby
        room={room}
        isHost={isHost}
        userId={session?.user?.id || ''}
        socket={socket}
      />
    );
  }

  if (phase === 'GAME_OVER') {
    return <GameOver isHost={isHost} />;
  }

  // Playing phase (QUESTION, DISCUSSING, JUDGING, RESULTS)
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left sidebar - Scoreboard */}
        <div className="lg:col-span-1">
          <Scoreboard />
        </div>

        {/* Center - Question and Timer */}
        <div className="lg:col-span-2 space-y-6">
          <Timer />
          <QuestionDisplay />
          {phase === 'DISCUSSING' && isCaptain && (
            <AnswerForm roomId={roomId} socket={socket} />
          )}
          {phase === 'DISCUSSING' && !isCaptain && myTeam && (
            <div className="text-center text-slate-400 bg-slate-800 border border-slate-700 rounded-xl p-4">
              განიხილეთ პასუხი გუნდთან. კაპიტანი გაგზავნის საბოლოო პასუხს.
            </div>
          )}
          {phase === 'JUDGING' && isHost && (
            <JudgingPanel roomId={roomId} socket={socket} />
          )}
          {phase === 'JUDGING' && !isHost && (
            <div className="text-center text-slate-400 bg-slate-800 border border-slate-700 rounded-xl p-4">
              ჰოსტი აფასებს პასუხებს...
            </div>
          )}
        </div>

        {/* Right sidebar - Chat */}
        <div className="lg:col-span-1">
          {myTeam ? (
            <ChatPanel roomId={roomId} socket={socket} teamName={myTeam.name} />
          ) : (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 text-slate-400 text-center">
              ჩატი ხელმისაწვდომია მხოლოდ გუნდის წევრებისთვის
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Inline JudgingPanel since it's tightly coupled to game-room
function JudgingPanel({
  roomId,
  socket,
}: {
  roomId: string;
  socket: ReturnType<typeof useSocket>;
}) {
  const answers = useGameStore((s) => s.answers);
  const currentQuestion = useGameStore((s) => s.currentQuestion);

  if (!socket || answers.length === 0) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 text-center">
        <p className="text-slate-400">არცერთ გუნდს არ უპასუხია</p>
        <button
          onClick={() => socket?.emit('game:next-question', { roomId })}
          className="mt-4 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-900 rounded-lg font-medium"
        >
          შემდეგი კითხვა
        </button>
      </div>
    );
  }

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 space-y-4">
      <div className="text-sm text-slate-400 mb-2">
        სწორი პასუხი:{' '}
        <span className="text-amber-400 font-medium">
          {currentQuestion?.text ? '(იხ. ქვემოთ)' : ''}
        </span>
      </div>

      {answers.map((answer) => (
        <div
          key={answer.id}
          className={`p-4 rounded-lg border ${
            answer.isCorrect === true
              ? 'border-green-500/50 bg-green-500/10'
              : answer.isCorrect === false
              ? 'border-red-500/50 bg-red-500/10'
              : 'border-slate-600 bg-slate-700'
          }`}
        >
          <div className="flex justify-between items-center mb-2">
            <span className="font-medium text-slate-200">{answer.teamName}</span>
            {answer.isCorrect === null && (
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    socket.emit('game:judge-answer', {
                      roomId,
                      answerId: answer.id,
                      isCorrect: true,
                    })
                  }
                  className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm"
                >
                  სწორია
                </button>
                <button
                  onClick={() =>
                    socket.emit('game:judge-answer', {
                      roomId,
                      answerId: answer.id,
                      isCorrect: false,
                    })
                  }
                  className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm"
                >
                  არასწორია
                </button>
              </div>
            )}
            {answer.isCorrect === true && (
              <span className="text-green-400 text-sm font-medium">სწორია</span>
            )}
            {answer.isCorrect === false && (
              <span className="text-red-400 text-sm font-medium">არასწორია</span>
            )}
          </div>
          <p className="text-slate-300">{answer.text}</p>
        </div>
      ))}

      {answers.every((a) => a.isCorrect !== null) && (
        <button
          onClick={() => socket.emit('game:next-question', { roomId })}
          className="w-full mt-4 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-900 rounded-lg font-medium"
        >
          შემდეგი კითხვა
        </button>
      )}
    </div>
  );
}
