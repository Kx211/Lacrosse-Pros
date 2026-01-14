
export type Conference = 'Eastern' | 'Western' | 'Alpha';

export interface Team {
  id: string;
  name: string;
  conference: Conference;
  color: string;
  secondaryColor: string;
  ranking: number;
  description: string;
  ratings: {
    offense: number;
    defense: number;
    goalie: number;
  };
  logo: string;
}

export type GameState = 'TERMS' | 'INITIAL_NAME_ENTRY' | 'MENU' | 'SETTINGS' | 'TEAM_SELECT' | 'NAME_ENTRY' | 'GAME' | 'PAUSED' | 'GOAL' | 'FACEOFF' | 'OUT_OF_BOUNDS' | 'LEADERBOARD' | 'DEV_PANEL' | 'GREEN_VEIL';

export interface DevChatMessage {
  sender: string;
  text: string;
  timestamp: number;
}

export interface DebugOptions {
  showFPS: boolean;
  showPing: boolean;
  showHitboxes: boolean;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  shotsMade: number;
  timePlayed: number; 
  profilePic: string; 
  lastPlayed: number;
}

export interface CustomPlayer {
  name: string;
  teammateNames: string[];
}
