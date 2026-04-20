'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { RoomCard } from './room-card';
import { CreateRoomModal } from './create-room-modal';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

export function RoomList() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [rooms, setRooms] = useState<any[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [joinError, setJoinError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
      return;
    }
    if (status === 'authenticated') {
      fetchRooms();
    }
  }, [status, router]);

  async function fetchRooms() {
    try {
      const res = await fetch('/api/rooms');
      const data = await res.json();
      setRooms(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    setJoinError('');

    try {
      const res = await fetch('/api/rooms/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: joinCode }),
      });

      const data = await res.json();

      if (!res.ok) {
        setJoinError(data.error);
        return;
      }

      router.push(`/rooms/${data.roomId}`);
    } catch {
      setJoinError('შეცდომა');
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-slate-400">იტვირთება...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-slate-100">ოთახები</h1>
        <Button onClick={() => setShowCreate(true)}>ოთახის შექმნა</Button>
      </div>

      {/* Join by code */}
      <div className="mb-8 p-4 bg-slate-800 border border-slate-700 rounded-xl">
        <h2 className="text-sm font-medium text-slate-300 mb-3">
          კოდით შეერთება
        </h2>
        <form onSubmit={handleJoin} className="flex gap-3">
          <Input
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder="ABCDEF"
            maxLength={6}
            className="font-mono tracking-widest text-center"
          />
          <Button type="submit" disabled={joinCode.length < 6}>
            შეერთება
          </Button>
        </form>
        {joinError && <p className="text-red-400 text-sm mt-2">{joinError}</p>}
      </div>

      {/* Room list */}
      {rooms.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-400 text-lg">ჯერ ოთახები არ არის</p>
          <p className="text-slate-500 text-sm mt-2">
            შექმენით ახალი ოთახი ან შეუერთდით კოდით
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {rooms.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      )}

      <CreateRoomModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
      />
    </div>
  );
}
