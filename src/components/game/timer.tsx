'use client';

import { useGameStore } from '@/stores/game-store';
import { TIMER_DURATION } from '@/lib/constants';

export function Timer() {
  const secondsLeft = useGameStore((s) => s.secondsLeft);
  const phase = useGameStore((s) => s.phase);

  if (phase === 'JUDGING' || phase === 'GAME_OVER') return null;

  const progress = secondsLeft / TIMER_DURATION;
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  // Color based on time
  let strokeColor = '#22c55e'; // green
  if (secondsLeft <= 10) strokeColor = '#ef4444'; // red
  else if (secondsLeft <= 30) strokeColor = '#f59e0b'; // amber

  const isPulsing = secondsLeft <= 5 && secondsLeft > 0;

  return (
    <div className="flex justify-center">
      <div className={`relative ${isPulsing ? 'animate-pulse' : ''}`}>
        <svg width="160" height="160" className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="#334155"
            strokeWidth="8"
          />
          {/* Progress circle */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-linear"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className="text-4xl font-bold font-mono"
            style={{ color: strokeColor }}
          >
            {secondsLeft}
          </span>
        </div>
      </div>
    </div>
  );
}
