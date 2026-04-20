'use client';

import { useGameStore } from '@/stores/game-store';
import { useRouter } from 'next/navigation';
import { Button } from '../ui/button';
import { Card } from '../ui/card';

interface GameOverProps {
  isHost: boolean;
}

export function GameOver({ isHost }: GameOverProps) {
  const scores = useGameStore((s) => s.scores);
  const router = useRouter();

  const sortedScores = [...scores].sort((a, b) => b.score - a.score);
  const winner = sortedScores[0];

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-amber-500 mb-2">
          თამაში დასრულდა!
        </h1>
        {winner && (
          <p className="text-xl text-slate-300">
            გამარჯვებული:{' '}
            <span className="text-amber-400 font-bold">{winner.teamName}</span>
            {' '}({winner.score} ქულა)
          </p>
        )}
      </div>

      <Card>
        <h2 className="text-lg font-bold text-slate-200 mb-4">
          საბოლოო შედეგები
        </h2>
        <div className="space-y-3">
          {sortedScores.map((score, i) => (
            <div
              key={score.teamId}
              className={`flex items-center justify-between p-4 rounded-lg ${
                i === 0
                  ? 'bg-amber-500/20 border border-amber-500/30'
                  : 'bg-slate-700/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">
                  {i === 0 ? '\u{1F3C6}' : i === 1 ? '\u{1F948}' : i === 2 ? '\u{1F949}' : `${i + 1}.`}
                </span>
                <span className="text-lg font-medium text-slate-200">
                  {score.teamName}
                </span>
              </div>
              <span className="text-2xl font-bold text-amber-400">
                {score.score}
              </span>
            </div>
          ))}
        </div>
      </Card>

      <div className="flex gap-4 mt-8 justify-center">
        <Button onClick={() => router.push('/rooms')}>
          ოთახებზე დაბრუნება
        </Button>
      </div>
    </div>
  );
}
