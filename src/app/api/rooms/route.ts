import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ROOM_CODE_LENGTH, DEFAULT_QUESTIONS, DEFAULT_MAX_TEAMS, MIN_QUESTIONS, MAX_QUESTIONS } from '@/lib/constants';

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'ავტორიზაცია საჭიროა' }, { status: 401 });
    }

    const { name, maxTeams, questionCount, teamNames } = await request.json();

    if (!name?.trim()) {
      return NextResponse.json({ error: 'ოთახის სახელი საჭიროა' }, { status: 400 });
    }

    const qCount = Math.min(Math.max(questionCount || DEFAULT_QUESTIONS, MIN_QUESTIONS), MAX_QUESTIONS);

    // Generate unique room code
    let code: string;
    let attempts = 0;
    do {
      code = generateRoomCode();
      const existing = await prisma.room.findUnique({ where: { code } });
      if (!existing) break;
      attempts++;
    } while (attempts < 10);

    const room = await prisma.room.create({
      data: {
        code,
        name: name.trim(),
        hostId: session.user.id,
        maxTeams: maxTeams || DEFAULT_MAX_TEAMS,
        questionCount: qCount,
        teams: {
          create: (teamNames && teamNames.length > 0
            ? teamNames
            : ['გუნდი 1', 'გუნდი 2']
          ).map((teamName: string) => ({
            name: teamName,
          })),
        },
      },
      include: {
        teams: true,
        host: { select: { id: true, displayName: true } },
      },
    });

    return NextResponse.json(room);
  } catch {
    return NextResponse.json({ error: 'ოთახის შექმნა ვერ მოხერხდა' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const rooms = await prisma.room.findMany({
      where: { status: 'WAITING' },
      include: {
        host: { select: { displayName: true } },
        teams: {
          include: { _count: { select: { members: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(rooms);
  } catch {
    return NextResponse.json({ error: 'ოთახების ჩატვირთვა ვერ მოხერხდა' }, { status: 500 });
  }
}
