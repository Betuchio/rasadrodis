'use client';

import { useGameStore } from '@/stores/game-store';
import { Card } from '../ui/card';

export function Scoreboard() {
  const scores = useGameStore((s) => s.scores);
  const currentQuestion = useGameStore((s) => s.currentQuestion);
  const submittedTeams = useGameStore((s) => s.submittedTeams);

  const sortedScores = [...scores].sort((a, b) => b.score - a.score);

  return (
    <Card>
      <h3 className="text-sm font-medium text-slate-400 mb-3 uppercase tracking-wider">
        ქულები
      </h3>

      {sortedScores.length === 0 ? (
        <p className="text-slate-500 text-sm">თამაში ჯერ არ დაწყებულა</p>
      ) : (
        <div className="space-y-2">
          {sortedScores.map((score, i) => {
            const hasSubmitted = submittedTeams.includes(score.teamId);
            return (
              <div
                key={score.teamId}
                className={`flex items-center justify-between p-3 rounded-lg ${
                  i === 0 ? 'bg-amber-500/10 border border-amber-500/20' : 'bg-slate-700/50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 text-sm font-mono w-5">
                    {i + 1}.
                  </span>
                  <span className="text-slate-200 font-medium">
                    {score.teamName}
                  </span>
                  {hasSubmitted && (
                    <span className="text-green-400 text-xs">&#10003;</span>
                  )}
                </div>
                <span className="text-xl font-bold text-amber-400">
                  {score.score}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {currentQuestion && (
        <div className="mt-4 pt-3 border-t border-slate-700">
          <p className="text-xs text-slate-500">
            კითხვა {currentQuestion.orderNum}
          </p>
        </div>
      )}
    </Card>
  );
}
