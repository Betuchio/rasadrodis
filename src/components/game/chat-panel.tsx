'use client';

import { useState, useRef, useEffect } from 'react';
import type { Socket } from 'socket.io-client';
import type { ClientToServerEvents, ServerToClientEvents } from '@/types/socket';
import { useChatStore } from '@/stores/chat-store';
import { Card } from '../ui/card';

interface ChatPanelProps {
  roomId: string;
  socket: Socket<ServerToClientEvents, ClientToServerEvents> | null;
  teamName: string;
}

export function ChatPanel({ roomId, socket, teamName }: ChatPanelProps) {
  const [text, setText] = useState('');
  const messages = useChatStore((s) => s.messages);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || !socket) return;

    socket.emit('chat:send', { roomId, text: text.trim() });
    setText('');
  }

  return (
    <Card className="flex flex-col h-[500px]">
      <div className="flex items-center gap-2 pb-3 border-b border-slate-700">
        <h3 className="text-sm font-medium text-slate-300">
          {teamName} - ჩატი
        </h3>
        <span className="text-xs text-slate-500">
          (მხოლოდ თქვენი გუნდი ხედავს)
        </span>
      </div>

      <div className="flex-1 overflow-y-auto py-3 space-y-2">
        {messages.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-8">
            ჯერ მესიჯები არ არის
          </p>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="px-1">
              <span className="text-amber-400 text-sm font-medium">
                {msg.displayName}:
              </span>{' '}
              <span className="text-slate-300 text-sm">{msg.text}</span>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="flex gap-2 pt-3 border-t border-slate-700">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="დაწერეთ..."
          className="flex-1 px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-500"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="px-3 py-2 bg-amber-500 hover:bg-amber-600 text-slate-900 rounded-lg text-sm font-medium disabled:opacity-50"
        >
          &rarr;
        </button>
      </form>
    </Card>
  );
}
