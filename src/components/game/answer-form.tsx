'use client';

import { useState } from 'react';
import type { Socket } from 'socket.io-client';
import type { ClientToServerEvents, ServerToClientEvents } from '@/types/socket';
import { useGameStore } from '@/stores/game-store';
import { Input } from '../ui/input';
import { Button } from '../ui/button';

interface AnswerFormProps {
  roomId: string;
  socket: Socket<ServerToClientEvents, ClientToServerEvents> | null;
}

export function AnswerForm({ roomId, socket }: AnswerFormProps) {
  const [answer, setAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const secondsLeft = useGameStore((s) => s.secondsLeft);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!answer.trim() || !socket || submitted) return;

    socket.emit('game:submit-answer', {
      roomId,
      text: answer.trim(),
    });
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 text-center">
        <p className="text-green-400 font-medium">პასუხი გაგზავნილია!</p>
        <p className="text-slate-400 text-sm mt-1">ველოდებით სხვა გუნდებს...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-slate-800 border border-slate-700 rounded-xl p-4">
      <label className="block text-sm font-medium text-amber-400 mb-2">
        კაპიტნის პასუხი
      </label>
      <div className="flex gap-3">
        <Input
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="შეიყვანეთ პასუხი..."
          disabled={secondsLeft <= 0}
          autoFocus
        />
        <Button type="submit" disabled={!answer.trim() || secondsLeft <= 0}>
          გაგზავნა
        </Button>
      </div>
    </form>
  );
}
