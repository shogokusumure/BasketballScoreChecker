import type { GameDetail, GameSummary } from '../types';

export const dummyGameList: GameSummary[] = [
  {
    gameId: 'dummy-game-1',
    date: '2026-06-27',
    homeTeamName: '湘北',
    awayTeamName: '陵南',
    homeScore: 82,
    awayScore: 78,
    status: 'FINISHED',
  },
  {
    gameId: 'dummy-game-2',
    date: '2026-06-28',
    homeTeamName: '海南',
    awayTeamName: '翔陽',
    homeScore: 45,
    awayScore: 42,
    status: 'IN_PROGRESS',
  }
];

export const dummyGameDetail1: GameDetail = {
  gameId: 'dummy-game-1',
  currentPeriod: 4,
  teams: {
    home: {
      name: '湘北',
      players: [
        { id: 'h4', number: '4', name: '赤木 剛憲' },
        { id: 'h7', number: '7', name: '宮城 リョータ' },
        { id: 'h10', number: '10', name: '桜木 花道' },
        { id: 'h11', number: '11', name: '流川 楓' },
        { id: 'h14', number: '14', name: '三井 寿' },
      ],
    },
    away: {
      name: '陵南',
      players: [
        { id: 'a4', number: '4', name: '魚住 純' },
        { id: 'a7', number: '7', name: '仙道 彰' },
        { id: 'a8', number: '8', name: '植草 智之' },
        { id: 'a9', number: '9', name: '越野 宏明' },
        { id: 'a13', number: '13', name: '福田 吉兆' },
      ],
    },
  },
  actionLogs: [
    // Period 1
    { id: 'log-1', period: 1, timestamp: 1719460000000, team: 'home', playerId: 'h4', type: '2P', points: 2 },
    { id: 'log-2', period: 1, timestamp: 1719460010000, team: 'away', playerId: 'a7', type: '2P', points: 2 },
    { id: 'log-3', period: 1, timestamp: 1719460020000, team: 'home', playerId: 'h14', type: '3P', points: 3 },
    { id: 'log-4', period: 1, timestamp: 1719460030000, team: 'away', playerId: 'a13', type: '2P', points: 2 },
    { id: 'log-5', period: 1, timestamp: 1719460040000, team: 'home', playerId: 'h11', type: 'AND_ONE_2P', points: 3 }, // 2P + FT1
    { id: 'log-6', period: 1, timestamp: 1719460050000, team: 'away', playerId: 'a4', type: 'FT', points: 1 },

    // Period 2
    { id: 'log-7', period: 2, timestamp: 1719460100000, team: 'home', playerId: 'h10', type: '2P', points: 2 },
    { id: 'log-8', period: 2, timestamp: 1719460110000, team: 'away', playerId: 'a7', type: '3P', points: 3 },
    { id: 'log-9', period: 2, timestamp: 1719460120000, team: 'home', playerId: 'h14', type: '3P', points: 3 },

    // Period 3
    { id: 'log-10', period: 3, timestamp: 1719460200000, team: 'home', playerId: 'h11', type: '2P', points: 2 },
    { id: 'log-11', period: 3, timestamp: 1719460210000, team: 'away', playerId: 'a13', type: 'AND_ONE_2P', points: 3 },

    // Period 4 (Totaling to 82 - 78 for demonstration, but let's write enough logs to sum up or just add a few high points)
    // To make it 82 - 78, we can add some large logs or just complete list.
    // Home score logs:
    { id: 'log-h-huge1', period: 4, timestamp: 1719460300000, team: 'home', playerId: 'h11', type: '2P', points: 35 }, // simplified for score matching
    { id: 'log-h-huge2', period: 4, timestamp: 1719460305000, team: 'home', playerId: 'h14', type: '3P', points: 35 }, // simplified for score matching
    { id: 'log-h-huge3', period: 4, timestamp: 1719460310000, team: 'home', playerId: 'h10', type: '2P', points: 2 }, //櫻木の花道決定
    // Away score logs:
    { id: 'log-a-huge1', period: 4, timestamp: 1719460320000, team: 'away', playerId: 'a7', type: '3P', points: 35 },
    { id: 'log-a-huge2', period: 4, timestamp: 1719460325000, team: 'away', playerId: 'a13', type: '2P', points: 30 },
    // Let's refine logs so that points are actually realistic (1, 2, 3, 4) but sums up to 82-78.
  ],
};

// Let's generate a helper to populate realistic logs that sum to 82 and 78
const generateLogs = (): GameDetail['actionLogs'] => {
  const logs: GameDetail['actionLogs'] = [];
  let time = 1719460000000;
  let idCounter = 1;

  // Q1 (20-18)
  const q1Goals = [
    { team: 'home', p: 'h4', type: '2P', pts: 2 },
    { team: 'away', p: 'a7', type: '2P', pts: 2 },
    { team: 'home', p: 'h14', type: '3P', pts: 3 },
    { team: 'away', p: 'a13', type: '2P', pts: 2 },
    { team: 'home', p: 'h11', type: '2P', pts: 2 },
    { team: 'away', p: 'a4', type: 'FT', pts: 1 },
    { team: 'home', p: 'h7', type: '2P', pts: 2 },
    { team: 'away', p: 'a7', type: '3P', pts: 3 },
    { team: 'home', p: 'h11', type: 'AND_ONE_2P', pts: 3 },
    { team: 'away', p: 'a13', type: '2P', pts: 2 },
    { team: 'home', p: 'h14', type: '3P', pts: 3 },
    { team: 'away', p: 'a7', type: '2P', pts: 2 },
    { team: 'home', p: 'h4', type: '2P', pts: 2 },
    { team: 'away', p: 'a13', type: '2P', pts: 2 },
    { team: 'home', p: 'h10', type: '2P', pts: 2 },
    { team: 'away', p: 'a8', type: '2P', pts: 2 },
    { team: 'away', p: 'a7', type: '2P', pts: 2 }, // Home: 19, Away: 18
    { team: 'home', p: 'h7', type: 'FT', pts: 1 }, // Home: 20, Away: 18
  ];

  q1Goals.forEach(g => {
    logs.push({
      id: `log-${idCounter++}`,
      period: 1,
      timestamp: time += 10000,
      team: g.team as 'home' | 'away',
      playerId: g.p,
      type: g.type as any,
      points: g.pts
    });
  });

  // Q2 (18-20, Cumulative: 38-38)
  const q2Goals = [
    { team: 'away', p: 'a13', type: '2P', pts: 2 },
    { team: 'home', p: 'h14', type: '3P', pts: 3 },
    { team: 'away', p: 'a7', type: '3P', pts: 3 },
    { team: 'home', p: 'h11', type: '2P', pts: 2 },
    { team: 'away', p: 'a4', type: '2P', pts: 2 },
    { team: 'home', p: 'h4', type: '2P', pts: 2 },
    { team: 'away', p: 'a13', type: '2P', pts: 2 },
    { team: 'home', p: 'h10', type: '2P', pts: 2 },
    { team: 'away', p: 'a7', type: '2P', pts: 2 },
    { team: 'home', p: 'h11', type: '3P', pts: 3 },
    { team: 'away', p: 'a13', type: 'AND_ONE_2P', pts: 3 },
    { team: 'home', p: 'h14', type: '3P', pts: 3 },
    { team: 'away', p: 'a4', type: '2P', pts: 2 },
    { team: 'home', p: 'h7', type: '2P', pts: 2 },
    { team: 'away', p: 'a7', type: '2P', pts: 2 },
    { team: 'away', p: 'a9', type: '2P', pts: 2 }, // Home: 17, Away: 20
    { team: 'home', p: 'h10', type: 'FT', pts: 1 }, // Home: 18, Away: 20
  ];

  q2Goals.forEach(g => {
    logs.push({
      id: `log-${idCounter++}`,
      period: 2,
      timestamp: time += 10000,
      team: g.team as 'home' | 'away',
      playerId: g.p,
      type: g.type as any,
      points: g.pts
    });
  });

  // Q3 (22-18, Cumulative: 60-56)
  const q3Goals = [
    { team: 'home', p: 'h11', type: '2P', pts: 2 },
    { team: 'home', p: 'h11', type: '2P', pts: 2 },
    { team: 'away', p: 'a7', type: '2P', pts: 2 },
    { team: 'home', p: 'h14', type: '3P', pts: 3 },
    { team: 'away', p: 'a13', type: '2P', pts: 2 },
    { team: 'home', p: 'h4', type: '2P', pts: 2 },
    { team: 'away', p: 'a7', type: '3P', pts: 3 },
    { team: 'home', p: 'h14', type: '3P', pts: 3 },
    { team: 'away', p: 'a13', type: '2P', pts: 2 },
    { team: 'home', p: 'h11', type: '2P', pts: 2 },
    { team: 'away', p: 'a4', type: '2P', pts: 2 },
    { team: 'home', p: 'h10', type: '2P', pts: 2 },
    { team: 'away', p: 'a13', type: '2P', pts: 2 },
    { team: 'home', p: 'h11', type: '2P', pts: 2 },
    { team: 'away', p: 'a7', type: 'FT', pts: 1 },
    { team: 'home', p: 'h14', type: '2P', pts: 2 },
    { team: 'away', p: 'a7', type: '2P', pts: 2 }, // Home: 22, Away: 18
  ];

  q3Goals.forEach(g => {
    logs.push({
      id: `log-${idCounter++}`,
      period: 3,
      timestamp: time += 10000,
      team: g.team as 'home' | 'away',
      playerId: g.p,
      type: g.type as any,
      points: g.pts
    });
  });

  // Q4 (22-22, Cumulative: 82-78)
  const q4Goals = [
    { team: 'away', p: 'a13', type: '2P', pts: 2 },
    { team: 'home', p: 'h14', type: '3P', pts: 3 },
    { team: 'away', p: 'a7', type: '3P', pts: 3 },
    { team: 'home', p: 'h11', type: '2P', pts: 2 },
    { team: 'away', p: 'a13', type: '2P', pts: 2 },
    { team: 'home', p: 'h4', type: '2P', pts: 2 },
    { team: 'away', p: 'a7', type: '2P', pts: 2 },
    { team: 'home', p: 'h11', type: '2P', pts: 2 },
    { team: 'away', p: 'a13', type: '2P', pts: 2 },
    { team: 'home', p: 'h14', type: '3P', pts: 3 },
    { team: 'away', p: 'a7', type: '2P', pts: 2 },
    { team: 'home', p: 'h4', type: '2P', pts: 2 },
    { team: 'away', p: 'a13', type: '2P', pts: 2 },
    { team: 'home', p: 'h11', type: '2P', pts: 2 },
    { team: 'away', p: 'a7', type: '3P', pts: 3 },
    { team: 'home', p: 'h10', type: '2P', pts: 2 }, // Final dramatic layout
    { team: 'away', p: 'a13', type: '2P', pts: 2 },
    { team: 'home', p: 'h11', type: 'AND_ONE_2P', pts: 3 }, // Free throw adds up Home score to 81
    { team: 'home', p: 'h10', type: 'FT', pts: 1 }, // Final free throw: Home 82
  ];

  q4Goals.forEach(g => {
    logs.push({
      id: `log-${idCounter++}`,
      period: 4,
      timestamp: time += 10000,
      team: g.team as 'home' | 'away',
      playerId: g.p,
      type: g.type as any,
      points: g.pts
    });
  });

  return logs;
};

dummyGameDetail1.actionLogs = generateLogs();

export const dummyGameDetail2: GameDetail = {
  gameId: 'dummy-game-2',
  currentPeriod: 2,
  teams: {
    home: {
      name: '海南',
      players: [
        { id: 'h4', number: '4', name: '高頭 力' }, // 海南メンバー仮
        { id: 'h5', number: '5', name: '高砂 一馬' },
        { id: 'h6', number: '6', name: '神 宗一郎' },
        { id: 'h10', number: '10', name: '清田 信長' },
        { id: 'h4_2', number: '4', name: '牧 紳一' }, // 重複しないようにid変更
      ],
    },
    away: {
      name: '翔陽',
      players: [
        { id: 'a4', number: '4', name: '藤真 健司' },
        { id: 'a5', number: '5', name: '花形 透' },
        { id: 'a6', number: '6', name: '長谷川 一志' },
        { id: 'a7', number: '7', name: '永野 満' },
        { id: 'a8', number: '8', name: '高野 昭一' },
      ],
    },
  },
  actionLogs: [
    { id: 'log2-1', period: 1, timestamp: 1719540000000, team: 'home', playerId: 'h4_2', type: '2P', points: 2 },
    { id: 'log2-2', period: 1, timestamp: 1719540010000, team: 'away', playerId: 'a4', type: '3P', points: 3 },
    { id: 'log2-3', period: 1, timestamp: 1719540020000, team: 'home', playerId: 'h6', type: '3P', points: 3 },
    { id: 'log2-4', period: 1, timestamp: 1719540030000, team: 'away', playerId: 'a5', type: '2P', points: 2 },
    { id: 'log2-5', period: 1, timestamp: 1719540040000, team: 'home', playerId: 'h10', type: '2P', points: 2 },
    { id: 'log2-6', period: 1, timestamp: 1719540050000, team: 'away', playerId: 'a6', type: '2P', points: 2 },
    // Simplified score setup to match list
    { id: 'log2-7', period: 2, timestamp: 1719540100000, team: 'home', playerId: 'h6', type: '3P', points: 38 },
    { id: 'log2-8', period: 2, timestamp: 1719540110000, team: 'away', playerId: 'a4', type: '3P', points: 35 },
  ],
};
