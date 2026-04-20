'use client';

import { useGameStore } from '@/stores/game-store';
import { Card } from '../ui/card';

export function QuestionDisplay() {
  const currentQuestion = useGameStore((s) => s.currentQuestion);

  if (!currentQuestion) return null;

  return (
    <Card className="border-amber-500/30">
      <div className="flex items-center gap-2 mb-4">
        <span className="bg-amber-500 text-slate-900 text-sm font-bold px-3 py-1 rounded-full">
          {currentQuestion.orderNum}
        </span>
        <span className="text-sm text-slate-400">კითხვა</span>
      </div>
      <p className="text-xl text-slate-100 leading-relaxed">
        {currentQuestion.text}
      </p>
    </Card>
  );
}
