'use client';

import { useSession, signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function HomePage() {
  const { data: session } = useSession();
  const router = useRouter();

  return (
    <div className="min-h-[85vh] flex items-center justify-center">
      <div className="text-center max-w-2xl mx-auto px-4">
        <div className="text-6xl mb-6">&#129413;</div>
        <h1 className="text-5xl font-bold mb-4">
          <span className="text-amber-500">რა?</span>{' '}
          <span className="text-amber-400">სად?</span>{' '}
          <span className="text-amber-300">როდის?</span>
        </h1>
        <p className="text-xl text-slate-400 mb-8">
          ინტელექტუალური გუნდური თამაში ონლაინ.
          <br />
          შეკრიბეთ გუნდი, უპასუხეთ კითხვებს და გაიმარჯვეთ!
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {session ? (
            <Button size="lg" onClick={() => router.push('/rooms')}>
              ოთახებში შესვლა
            </Button>
          ) : (
            <>
              <Link href="/auth/signin">
                <Button size="lg">შესვლა</Button>
              </Link>
              <Button
                size="lg"
                variant="secondary"
                onClick={() => signIn('guest', { callbackUrl: '/rooms' })}
              >
                სტუმრად შესვლა
              </Button>
            </>
          )}
        </div>

        <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5">
            <h3 className="text-amber-400 font-semibold mb-2">60 წამი</h3>
            <p className="text-sm text-slate-400">
              თითოეულ კითხვაზე გუნდს 60 წამი აქვს განსახილველად
            </p>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5">
            <h3 className="text-amber-400 font-semibold mb-2">გუნდური</h3>
            <p className="text-sm text-slate-400">
              განიხილეთ პასუხი გუნდის ჩატში და კაპიტანი გაგზავნის
            </p>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5">
            <h3 className="text-amber-400 font-semibold mb-2">შეჯიბრი</h3>
            <p className="text-sm text-slate-400">
              შეჯიბრეთ სხვა გუნდებთან და გაიმარჯვეთ
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
