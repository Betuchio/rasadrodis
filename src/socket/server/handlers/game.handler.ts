import type { Server, Socket } from 'socket.io';
import type { ClientToServerEvents, ServerToClientEvents } from '../../../types/socket.js';
import { prisma } from '../../../lib/prisma.js';
import { getActiveRoom, setActiveRoom, deleteActiveRoom, clearTimer } from '../state/room-state.js';
import { startTimer } from './timer.handler.js';

type IoServer = Server<ClientToServerEvents, ServerToClientEvents>;
type IoSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

export function registerGameHandlers(io: IoServer, socket: IoSocket) {
  const userId = (socket.data as { userId: string }).userId;

  socket.on('game:start', async ({ roomId }) => {
    try {
      const room = await prisma.room.findUnique({
        where: { id: roomId },
        include: {
          teams: {
            include: { members: true },
          },
        },
      });

      if (!room || room.hostId !== userId) {
        socket.emit('error', { message: 'მხოლოდ ჰოსტს შეუძლია თამაშის დაწყება' });
        return;
      }

      if (room.status !== 'WAITING') {
        socket.emit('error', { message: 'თამაში უკვე დაწყებულია' });
        return;
      }

      const teamsWithMembers = room.teams.filter((t) => t.members.length > 0);
      if (teamsWithMembers.length < 2) {
        socket.emit('error', { message: 'მინიმუმ 2 გუნდი საჭიროა' });
        return;
      }

      // Check each team has a captain
      for (const team of teamsWithMembers) {
        const hasCaptain = team.members.some((m) => m.isCaptain);
        if (!hasCaptain) {
          socket.emit('error', { message: `გუნდ "${team.name}"-ს კაპიტანი არ ჰყავს` });
          return;
        }
      }

      // Get random questions
      const questions = await prisma.question.findMany({
        take: room.questionCount,
        orderBy: { createdAt: 'asc' },
        // Simple shuffle - in production use a better method
      });

      if (questions.length < room.questionCount) {
        socket.emit('error', {
          message: `საკმარისი კითხვები არ არის. არსებობს ${questions.length}, საჭიროა ${room.questionCount}`,
        });
        return;
      }

      // Shuffle questions
      for (let i = questions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [questions[i], questions[j]] = [questions[j], questions[i]];
      }

      const selectedQuestions = questions.slice(0, room.questionCount);

      // Create game in DB
      const game = await prisma.game.create({
        data: {
          roomId,
          questions: {
            create: selectedQuestions.map((q, i) => ({
              questionId: q.id,
              orderNum: i + 1,
            })),
          },
        },
        include: {
          questions: {
            include: { question: true },
            orderBy: { orderNum: 'asc' },
          },
        },
      });

      // Update room status
      await prisma.room.update({
        where: { id: roomId },
        data: { status: 'PLAYING' },
      });

      // Build team names map
      const teamNames = new Map<string, string>();
      const scores = new Map<string, number>();
      for (const team of teamsWithMembers) {
        teamNames.set(team.id, team.name);
        scores.set(team.id, 0);
      }

      // Initialize in-memory state
      setActiveRoom(roomId, {
        roomId,
        gameId: game.id,
        currentQuestionIndex: 0,
        questions: game.questions.map((gq) => ({
          id: gq.question.id,
          gameQuestionId: gq.id,
          text: gq.question.text,
          answer: gq.question.answer,
        })),
        timerInterval: null,
        secondsLeft: 60,
        submittedTeams: new Set(),
        scores,
        teamNames,
      });

      // Notify all players
      io.to(`room:${roomId}`).emit('game:started', { gameId: game.id });

      // Send first question
      sendCurrentQuestion(io, roomId);
    } catch (err) {
      console.error('game:start error', err);
      socket.emit('error', { message: 'თამაშის დაწყება ვერ მოხერხდა' });
    }
  });

  socket.on('game:submit-answer', async ({ roomId, text }) => {
    try {
      const state = getActiveRoom(roomId);
      if (!state) {
        socket.emit('error', { message: 'თამაში არ მიმდინარეობს' });
        return;
      }

      // Check if user is a captain
      const member = await prisma.teamMember.findFirst({
        where: { userId, team: { roomId }, isCaptain: true },
        include: { team: true },
      });

      if (!member) {
        socket.emit('error', { message: 'მხოლოდ კაპიტანს შეუძლია პასუხის გაგზავნა' });
        return;
      }

      if (state.submittedTeams.has(member.teamId)) {
        socket.emit('error', { message: 'თქვენმა გუნდმა უკვე უპასუხა' });
        return;
      }

      const currentQ = state.questions[state.currentQuestionIndex];

      // Save answer to DB
      await prisma.answer.create({
        data: {
          gameQuestionId: currentQ.gameQuestionId,
          teamId: member.teamId,
          submittedById: userId,
          text: text.trim(),
        },
      });

      state.submittedTeams.add(member.teamId);

      // Notify room that a team has submitted (without revealing the answer)
      io.to(`room:${roomId}`).emit('game:answer-submitted', {
        teamId: member.teamId,
        teamName: member.team.name,
      });

      // If all teams have submitted, stop timer early
      if (state.submittedTeams.size >= state.scores.size) {
        clearTimer(roomId);
        handleTimerExpired(io, roomId);
      }
    } catch {
      socket.emit('error', { message: 'პასუხის გაგზავნა ვერ მოხერხდა' });
    }
  });

  socket.on('game:judge-answer', async ({ roomId, answerId, isCorrect }) => {
    try {
      const room = await prisma.room.findUnique({ where: { id: roomId } });
      if (!room || room.hostId !== userId) {
        socket.emit('error', { message: 'მხოლოდ ჰოსტს შეუძლია შეფასება' });
        return;
      }

      const state = getActiveRoom(roomId);
      if (!state) return;

      const answer = await prisma.answer.update({
        where: { id: answerId },
        data: { isCorrect },
      });

      // Update score
      if (isCorrect) {
        const currentScore = state.scores.get(answer.teamId) || 0;
        state.scores.set(answer.teamId, currentScore + 1);
      }

      const currentQ = state.questions[state.currentQuestionIndex];

      io.to(`room:${roomId}`).emit('game:answer-judged', {
        answerId,
        teamId: answer.teamId,
        isCorrect,
        correctAnswer: currentQ.answer,
      });

      // Send updated scores
      const scores = Array.from(state.scores.entries()).map(([teamId, score]) => ({
        teamId,
        teamName: state.teamNames.get(teamId) || '',
        score,
      }));
      io.to(`room:${roomId}`).emit('game:scores', scores);
    } catch {
      socket.emit('error', { message: 'შეფასება ვერ მოხერხდა' });
    }
  });

  socket.on('game:next-question', async ({ roomId }) => {
    try {
      const room = await prisma.room.findUnique({ where: { id: roomId } });
      if (!room || room.hostId !== userId) {
        socket.emit('error', { message: 'მხოლოდ ჰოსტს შეუძლია' });
        return;
      }

      const state = getActiveRoom(roomId);
      if (!state) return;

      state.currentQuestionIndex++;

      if (state.currentQuestionIndex >= state.questions.length) {
        // Game over
        await endGame(io, roomId, state.gameId);
        return;
      }

      state.submittedTeams.clear();
      sendCurrentQuestion(io, roomId);
    } catch {
      socket.emit('error', { message: 'შემდეგ კითხვაზე გადასვლა ვერ მოხერხდა' });
    }
  });
}

function sendCurrentQuestion(io: IoServer, roomId: string) {
  const state = getActiveRoom(roomId);
  if (!state) return;

  const q = state.questions[state.currentQuestionIndex];

  // Update DB
  prisma.gameQuestion
    .update({
      where: { id: q.gameQuestionId },
      data: { shownAt: new Date() },
    })
    .catch(console.error);

  io.to(`room:${roomId}`).emit('game:question', {
    id: q.id,
    text: q.text,
    orderNum: state.currentQuestionIndex + 1,
  });

  // Start timer
  startTimer(io, roomId, () => {
    handleTimerExpired(io, roomId);
  });
}

function handleTimerExpired(io: IoServer, roomId: string) {
  const state = getActiveRoom(roomId);
  if (!state) return;

  const currentQ = state.questions[state.currentQuestionIndex];

  // Update DB
  prisma.gameQuestion
    .update({
      where: { id: currentQ.gameQuestionId },
      data: { closedAt: new Date() },
    })
    .catch(console.error);

  // Fetch all answers for this question and reveal them to the host
  prisma.answer
    .findMany({
      where: { gameQuestionId: currentQ.gameQuestionId },
      include: { team: true },
    })
    .then((answers) => {
      io.to(`room:${roomId}`).emit('game:answers-reveal', {
        answers: answers.map((a) => ({
          id: a.id,
          teamId: a.teamId,
          teamName: a.team.name,
          text: a.text,
          isCorrect: a.isCorrect,
        })),
      });
    })
    .catch(console.error);
}

async function endGame(io: IoServer, roomId: string, gameId: string) {
  const state = getActiveRoom(roomId);

  // Update DB
  await prisma.game.update({
    where: { id: gameId },
    data: { status: 'FINISHED' },
  });

  await prisma.room.update({
    where: { id: roomId },
    data: { status: 'FINISHED' },
  });

  const finalScores = state
    ? Array.from(state.scores.entries()).map(([teamId, score]) => ({
        teamId,
        teamName: state.teamNames.get(teamId) || '',
        score,
      }))
    : [];

  io.to(`room:${roomId}`).emit('game:over', { finalScores });

  // Clean up in-memory state
  deleteActiveRoom(roomId);
}
