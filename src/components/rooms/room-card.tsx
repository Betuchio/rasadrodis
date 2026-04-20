'use client';

import Link from 'next/link';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface RoomCardProps {
  room: {
    id: string;
    code: string;
    name: string;
    questionCount: number;
    host: { displayName: string };
    teams: { name: string; _count: { members: number } }[];
  };
}

export function RoomCard({ room }: RoomCardProps) {
  const totalPlayers = room.teams.reduce((sum, t) => sum + t._count.members, 0);

  return (
    <Link href={`/rooms/${room.id}`}>
      <Card className="hover:border-amber-500/50 transition-colors cursor-pointer">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-slate-100">{room.name}</h3>
          <Badge variant="warning">{room.code}</Badge>
        </div>
        <p className="text-sm text-slate-400 mb-3">
          ჰოსტი: {room.host.displayName}
        </p>
        <div className="flex items-center gap-4 text-sm text-slate-300">
          <span>{totalPlayers} მოთამაშე</span>
          <span>{room.teams.length} გუნდი</span>
          <span>{room.questionCount} კითხვა</span>
        </div>
      </Card>
    </Link>
  );
}
