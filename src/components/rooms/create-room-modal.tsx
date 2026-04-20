'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Modal } from '../ui/modal';
import { Input } from '../ui/input';
import { Button } from '../ui/button';

interface CreateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateRoomModal({ isOpen, onClose }: CreateRoomModalProps) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [questionCount, setQuestionCount] = useState(12);
  const [team1, setTeam1] = useState('');
  const [team2, setTeam2] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const teamNames = [team1 || 'გუნდი 1', team2 || 'გუნდი 2'];

      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          questionCount,
          maxTeams: 2,
          teamNames,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error);
        setLoading(false);
        return;
      }

      router.push(`/rooms/${data.id}`);
    } catch {
      setError('ოთახის შექმნა ვერ მოხერხდა');
      setLoading(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="ახალი ოთახის შექმნა">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="ოთახის სახელი"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="მაგ: საღამოს თამაში"
          required
        />
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">
            კითხვების რაოდენობა ({questionCount})
          </label>
          <input
            type="range"
            min={3}
            max={36}
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="w-full accent-amber-500"
          />
          <div className="flex justify-between text-xs text-slate-400">
            <span>3</span>
            <span>36</span>
          </div>
        </div>
        <Input
          label="პირველი გუნდი"
          value={team1}
          onChange={(e) => setTeam1(e.target.value)}
          placeholder="გუნდი 1"
        />
        <Input
          label="მეორე გუნდი"
          value={team2}
          onChange={(e) => setTeam2(e.target.value)}
          placeholder="გუნდი 2"
        />
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'იქმნება...' : 'შექმნა'}
        </Button>
      </form>
    </Modal>
  );
}
