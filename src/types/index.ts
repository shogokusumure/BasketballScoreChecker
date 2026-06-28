export type GameSummary = {
  gameId: string;       // UUIDv4 または 'game_タイムスタンプ'
  date: string;         // '2026-06-27'
  homeTeamName: string;
  awayTeamName: string;
  homeScore: number;
  awayScore: number;
  status: 'SETUP' | 'IN_PROGRESS' | 'FINISHED';
};

export type GameList = GameSummary[];

export type Player = {
  id: string;       // 'h1', 'h2'... / 'a1', 'a2'...
  number: string;   // 背番号
  name: string;     // 選手名
};

export type ActionType = 'FT' | '2P' | '3P' | 'AND_ONE_2P' | 'AND_ONE_3P';

export type ActionLog = {
  id: string;       // ログの一意識別子
  period: number;   // 記録されたQ (1, 2, 3...)
  timestamp: number;
  team: 'home' | 'away';
  playerId: string;
  type: ActionType;
  points: number;   // 1, 2, 3, 4
};

export type GameDetail = {
  gameId: string;
  currentPeriod: number;
  teams: {
    home: { name: string; players: Player[] };
    away: { name: string; players: Player[] };
  };
  actionLogs: ActionLog[];
};
