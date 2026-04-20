'use client';

import { create } from 'zustand';
import type { ChatMessage } from '../types/socket';

interface ChatStore {
  messages: ChatMessage[];
  addMessage: (message: ChatMessage) => void;
  reset: () => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  messages: [],

  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),

  reset: () => set({ messages: [] }),
}));
