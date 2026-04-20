export type RoomStatus = 'WAITING' | 'PLAYING' | 'FINISHED';

export interface Player {
  id: string;
  displayName: string;
  isGuest: boolean;
}

export interface TeamMember {
  id: string;
  userId: string;
  displayName: string;
  isCaptain: boolean;
}

export interface Team {
  id: string;
  name: string;
  members: TeamMember[];
}

export interface Room {
  id: string;
  code: string;
  name: string;
  hostId: string;
  status: RoomStatus;
  maxTeams: number;
  questionCount: number;
  teams: Team[];
  players: Player[];
}
