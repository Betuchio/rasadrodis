'use client';

import { useParams } from 'next/navigation';
import { GameRoom } from '@/components/game/game-room';

export default function RoomPage() {
  const params = useParams();
  const roomId = params.roomId as string;

  return <GameRoom roomId={roomId} />;
}
