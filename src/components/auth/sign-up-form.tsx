'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import Link from 'next/link';

export function SignUpForm() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, displayName }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'რეგისტრაცია ვერ მოხერხდა');
        setLoading(false);
        return;
      }

      // Auto sign in after registration
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        router.push('/auth/signin');
      } else {
        router.push('/rooms');
      }
    } catch {
      setError('რეგისტრაცია ვერ მოხერხდა');
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm mx-auto">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="სახელი"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="თქვენი სახელი"
          required
        />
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
          placeholder="მინიმუმ 6 სიმბოლო"
          minLength={6}
          required
        />
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'იტვირთება...' : 'რეგისტრაცია'}
        </Button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-400">
        უკვე გაქვთ ანგარიში?{' '}
        <Link href="/auth/signin" className="text-amber-500 hover:text-amber-400">
          შესვლა
        </Link>
      </p>
    </div>
  );
}
