import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'ავტორიზაცია საჭიროა' }, { status: 401 });
    }

    const { code } = await request.json();

    if (!code?.trim()) {
      return NextResponse.json({ error: 'ოთახის კოდი საჭიროა' }, { status: 400 });
    }

    const room = await prisma.room.findUnique({
      where: { code: code.trim().toUpperCase() },
    });

    if (!room) {
      return NextResponse.json({ error: 'ოთახი ვერ მოიძებნა' }, { status: 404 });
    }

    if (room.status !== 'WAITING') {
      return NextResponse.json({ error: 'ოთახში შეერთება ვერ მოხერხდა - თამაში უკვე მიმდინარეობს' }, { status: 400 });
    }

    return NextResponse.json({ roomId: room.id });
  } catch {
    return NextResponse.json({ error: 'შეცდომა' }, { status: 500 });
  }
}
