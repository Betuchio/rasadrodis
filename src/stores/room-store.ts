'use client';

import { create } from 'zustand';
import type { Room, Team, Player } from '../types/room';

interface RoomStore {
  room: Room | null;
  setRoom: (room: Room) => void;
  updateTeam: (team: Team) => void;
  addPlayer: (player: Player) => void;
  removePlayer: (userId: string) => void;
  reset: () => void;
}

export const useRoomStore = create<RoomStore>((set) => ({
  room: null,

  setRoom: (room) => set({ room }),

  updateTeam: (team) =>
    set((state) => {
      if (!state.room) return state;
      const teams = state.room.teams.map((t) => (t.id === team.id ? team : t));
      // If this is a new team, add it
      if (!teams.find((t) => t.id === team.id)) {
        teams.push(team);
      }
      return { room: { ...state.room, teams } };
    }),

  addPlayer: (player) =>
    set((state) => {
      if (!state.room) return state;
      return { room: { ...state.room, players: [...state.room.players, player] } };
    }),

  removePlayer: (userId) =>
    set((state) => {
      if (!state.room) return state;
      return {
        room: {
          ...state.room,
          players: state.room.players.filter((p) => p.id !== userId),
        },
      };
    }),

  reset: () => set({ room: null }),
}));
