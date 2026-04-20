'use client';

import type { Team } from '@/types/room';
import type { Socket } from 'socket.io-client';
import type { ClientToServerEvents, ServerToClientEvents } from '@/types/socket';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface TeamPanelProps {
  team: Team;
  roomId: string;
  userId: string;
  isHost: boolean;
  socket: Socket<ServerToClientEvents, ClientToServerEvents> | null;
}

export function TeamPanel({ team, roomId, userId, isHost, socket }: TeamPanelProps) {
  const isInTeam = team.members.some((m) => m.userId === userId);

  function handleJoin() {
    socket?.emit('team:join', { roomId, teamId: team.id });
  }

  function handleLeave() {
    socket?.emit('team:leave', { roomId, teamId: team.id });
  }

  function handleSetCaptain(targetUserId: string) {
    socket?.emit('team:set-captain', { roomId, teamId: team.id, userId: targetUserId });
  }

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-slate-100">{team.name}</h3>
        <span className="text-sm text-slate-400">{team.members.length}/6</span>
      </div>

      <div className="space-y-2 mb-4 min-h-[80px]">
        {team.members.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-4">
            ჯერ არავინაა
          </p>
        ) : (
          team.members.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between p-2 bg-slate-700/50 rounded-lg"
            >
              <div className="flex items-center gap-2">
                <span className="text-slate-200">{member.displayName}</span>
                {member.isCaptain && (
                  <Badge variant="warning">კაპიტანი</Badge>
                )}
              </div>
              {isHost && !member.isCaptain && (
                <button
                  onClick={() => handleSetCaptain(member.userId)}
                  className="text-xs text-amber-400 hover:text-amber-300"
                >
                  კაპიტნად
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {!isInTeam ? (
        <Button variant="secondary" className="w-full" onClick={handleJoin}>
          გუნდში შესვლა
        </Button>
      ) : (
        <Button variant="ghost" className="w-full" onClick={handleLeave}>
          გუნდიდან გასვლა
        </Button>
      )}
    </Card>
  );
}
