import type { GameList, GameDetail, GameSummary } from '../types';

const GAME_LIST_KEY = 'basket_game_list';
const GAME_DETAIL_PREFIX = 'basket_game_detail_';

// 試合一覧インデックスの取得
export const getGameList = (): GameList => {
  try {
    const data = localStorage.getItem(GAME_LIST_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading game list from LocalStorage', error);
    return [];
  }
};

// 試合一覧インデックスの保存
export const saveGameList = (list: GameList): void => {
  try {
    localStorage.setItem(GAME_LIST_KEY, JSON.stringify(list));
  } catch (error) {
    console.error('Error saving game list to LocalStorage', error);
  }
};

// 特定の試合詳細データの取得
export const getGameDetail = (gameId: string): GameDetail | null => {
  try {
    const data = localStorage.getItem(`${GAME_DETAIL_PREFIX}${gameId}`);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error(`Error reading game detail for ${gameId} from LocalStorage`, error);
    return null;
  }
};

// スコア計算ロジック
export const calculateScores = (actionLogs: GameDetail['actionLogs']) => {
  const homeScore = actionLogs
    .filter((log) => log.team === 'home')
    .reduce((sum, log) => sum + log.points, 0);

  const awayScore = actionLogs
    .filter((log) => log.team === 'away')
    .reduce((sum, log) => sum + log.points, 0);

  return { homeScore, awayScore };
};

// 試合詳細データの保存と一覧インデックスの同期
export const saveGameDetail = (detail: GameDetail, status?: GameSummary['status']): void => {
  try {
    // 1. 詳細データの保存
    localStorage.setItem(`${GAME_DETAIL_PREFIX}${detail.gameId}`, JSON.stringify(detail));

    // 2. スコアの再計算
    const { homeScore, awayScore } = calculateScores(detail.actionLogs);

    // 3. 一覧インデックスの同期
    const list = getGameList();
    const index = list.findIndex((item) => item.gameId === detail.gameId);

    if (index !== -1) {
      // 既存ゲームの更新
      list[index] = {
        ...list[index],
        homeScore,
        awayScore,
        status: status || list[index].status,
      };
    } else {
      // 新規ゲームの追加
      const newSummary: GameSummary = {
        gameId: detail.gameId,
        date: new Date().toISOString().split('T')[0], // YYYY-MM-DD
        homeTeamName: detail.teams.home.name,
        awayTeamName: detail.teams.away.name,
        homeScore,
        awayScore,
        status: status || 'SETUP',
      };
      list.unshift(newSummary); // 新しいものを先頭に追加
    }
    saveGameList(list);
  } catch (error) {
    console.error(`Error saving game detail for ${detail.gameId} to LocalStorage`, error);
  }
};

// 試合データの削除
export const deleteGame = (gameId: string): void => {
  try {
    localStorage.removeItem(`${GAME_DETAIL_PREFIX}${gameId}`);
    const list = getGameList();
    const updatedList = list.filter((item) => item.gameId !== gameId);
    saveGameList(updatedList);
  } catch (error) {
    console.error(`Error deleting game ${gameId} from LocalStorage`, error);
  }
};
