'use client';

import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { Button } from '../ui/button';

export function Header() {
  const { data: session } = useSession();

  return (
    <header className="bg-slate-800 border-b border-slate-700">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl">&#129413;</span>
          <span className="text-xl font-bold text-amber-500">
            რა? სად? როდის?
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {session?.user ? (
            <>
              <span className="text-sm text-slate-300">
                {session.user.name}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => signOut({ callbackUrl: '/' })}
              >
                გასვლა
              </Button>
            </>
          ) : (
            <Link href="/auth/signin">
              <Button variant="primary" size="sm">
                შესვლა
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
