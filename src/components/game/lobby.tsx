'use client';

import type { Room } from '@/types/room';
import type { Socket } from 'socket.io-client';
import type { ClientToServerEvents, ServerToClientEvents } from '@/types/socket';
import { TeamPanel } from './team-panel';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface LobbyProps {
  room: Room;
  isHost: boolean;
  userId: string;
  socket: Socket<ServerToClientEvents, ClientToServerEvents> | null;
}

export function Lobby({ room, isHost, userId, socket }: LobbyProps) {
  function handleStart() {
    if (socket) {
      socket.emit('game:start', { roomId: room.id });
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Room header */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">{room.name}</h1>
            <p className="text-slate-400 mt-1">
              {room.questionCount} კითხვა
            </p>
          </div>
          <div className="text-right">
            <Badge variant="warning">{room.code}</Badge>
            <p className="text-xs text-slate-400 mt-1">ოთახის კოდი</p>
          </div>
        </div>

        {isHost && (
          <Button onClick={handleStart} size="lg" className="w-full">
            თამაშის დაწყება
          </Button>
        )}

        {!isHost && (
          <div className="text-center text-slate-400 bg-slate-900/50 rounded-lg p-3">
            ველოდებით ჰოსტს თამაშის დასაწყებად...
          </div>
        )}
      </div>

      {/* Teams */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {room.teams.map((team) => (
          <TeamPanel
            key={team.id}
            team={team}
            roomId={room.id}
            userId={userId}
            isHost={isHost}
            socket={socket}
          />
        ))}
      </div>
    </div>
  );
}
