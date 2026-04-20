'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import Link from 'next/link';

export function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError('არასწორი ელ-ფოსტა ან პაროლი');
    } else {
      router.push('/rooms');
    }
  }

  async function handleGuest() {
    setLoading(true);
    await signIn('guest', { callbackUrl: '/rooms' });
  }

  return (
    <div className="w-full max-w-sm mx-auto">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="ელ-ფოსტა"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          required
        />
        <Input
          label="პაროლი"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="******"
          required
        />
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'იტვირთება...' : 'შესვლა'}
        </Button>
      </form>

      <div className="mt-4 flex items-center gap-3">
        <div className="flex-1 h-px bg-slate-700" />
        <span className="text-slate-400 text-sm">ან</span>
        <div className="flex-1 h-px bg-slate-700" />
      </div>

      <Button
        variant="secondary"
        className="w-full mt-4"
        onClick={handleGuest}
        disabled={loading}
      >
        სტუმრად შესვლა
      </Button>

      <p className="mt-4 text-center text-sm text-slate-400">
        არ გაქვთ ანგარიში?{' '}
        <Link href="/auth/signup" className="text-amber-500 hover:text-amber-400">
          რეგისტრაცია
        </Link>
      </p>
    </div>
  );
}
