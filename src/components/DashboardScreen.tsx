import React, { useEffect, useState } from 'react';
import { Plus, Play, Eye, Trash2, Calendar, CheckCircle, Clock } from 'lucide-react';
import type { GameSummary } from '../types';
import { getGameList, deleteGame, saveGameList, saveGameDetail } from '../utils/storage';
import { dummyGameList, dummyGameDetail1, dummyGameDetail2 } from '../utils/dummyData';

type Props = {
  onNavigate: (screen: 'DASHBOARD' | 'SETUP' | 'GAME' | 'RESULT', gameId?: string) => void;
};

export const DashboardScreen: React.FC<Props> = ({ onNavigate }) => {
  const [games, setGames] = useState<GameSummary[]>([]);

  // 初回ロード時にデータを読み込む。空の場合はダミーデータをシードする。
  useEffect(() => {
    let list = getGameList();
    if (list.length === 0) {
      // ダミーデータをLocalStorageに書き込む
      saveGameList(dummyGameList);
      saveGameDetail(dummyGameDetail1, 'FINISHED');
      saveGameDetail(dummyGameDetail2, 'IN_PROGRESS');
      list = dummyGameList;
    }
    setGames(list);
  }, []);

  const handleDelete = (e: React.MouseEvent, gameId: string) => {
    e.stopPropagation(); // カードクリックの遷移イベント発火を防止
    if (confirm('この試合データを削除してもよろしいですか？この操作は取り消せません。')) {
      deleteGame(gameId);
      setGames(getGameList());
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Top Banner / Headline */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40 border border-slate-900 rounded-3xl p-6 sm:p-8 backdrop-blur-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 to-transparent pointer-events-none" />
        <div className="relative z-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Basketball Score Tracker
          </h2>
          <p className="text-slate-400 text-sm mt-1 max-w-lg">
            クォーター別のスコア、選手ごとの個人スタッツ、そしてSNS用のシェア画像まで、すべてをブラウザ上でシームレスに記録・管理できます。
          </p>
        </div>
        <button
          onClick={() => onNavigate('SETUP')}
          className="relative z-10 self-start md:self-center bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 font-bold px-6 py-3.5 rounded-2xl flex items-center gap-2 shadow-xl shadow-orange-500/10 hover:shadow-orange-500/25 hover:scale-[1.02] transition duration-200"
        >
          <Plus className="w-5 h-5 stroke-[2.5]" /> 新規試合を記録
        </button>
      </div>

      {/* Game List Section */}
      <div>
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          試合履歴
          <span className="bg-slate-900 border border-slate-800 text-slate-400 text-xs px-2 py-0.5 rounded-full">
            {games.length}
          </span>
        </h3>

        {games.length === 0 ? (
          <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-12 text-center text-slate-500">
            <p>試合データがありません。右上の「新規試合を記録」から開始してください。</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {games.map((game) => {
              const isFinished = game.status === 'FINISHED';
              return (
                <div
                  key={game.gameId}
                  onClick={() => onNavigate(isFinished ? 'RESULT' : 'GAME', game.gameId)}
                  className="bg-slate-900/50 hover:bg-slate-900 border border-slate-850/80 hover:border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between gap-4 cursor-pointer transition-all duration-200 group relative"
                >
                  {/* Top info and status badge */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      {game.date}
                    </span>

                    {isFinished ? (
                      <span className="text-xs bg-slate-800/80 border border-slate-750 text-slate-400 px-2.5 py-1 rounded-full flex items-center gap-1.5 font-medium">
                        <CheckCircle className="w-3.5 h-3.5 text-slate-500" />
                        終了済
                      </span>
                    ) : (
                      <span className="text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-full flex items-center gap-1.5 font-semibold animate-pulse">
                        <Clock className="w-3.5 h-3.5 text-emerald-400" />
                        進行中
                      </span>
                    )}
                  </div>

                  {/* Versus Display */}
                  <div className="flex items-center justify-between py-2">
                    {/* Home Team */}
                    <div className="flex flex-col items-start w-[38%]">
                      <span className="text-sm font-bold text-slate-300 truncate w-full text-left">
                        {game.homeTeamName}
                      </span>
                      <span className="text-xs text-slate-500 uppercase tracking-wider mt-0.5">Home</span>
                    </div>

                    {/* Score */}
                    <div className="flex items-center gap-2 justify-center w-[24%]">
                      <span className="text-2xl font-black text-slate-100 font-mono">
                        {game.homeScore}
                      </span>
                      <span className="text-slate-600 font-bold">-</span>
                      <span className="text-2xl font-black text-slate-100 font-mono">
                        {game.awayScore}
                      </span>
                    </div>

                    {/* Away Team */}
                    <div className="flex flex-col items-end w-[38%]">
                      <span className="text-sm font-bold text-slate-300 truncate w-full text-right">
                        {game.awayTeamName}
                      </span>
                      <span className="text-xs text-slate-500 uppercase tracking-wider mt-0.5">Away</span>
                    </div>
                  </div>

                  {/* Actions bar inside card */}
                  <div className="flex items-center justify-between border-t border-slate-900/60 pt-3 mt-1">
                    <button
                      type="button"
                      onClick={(e) => handleDelete(e, game.gameId)}
                      className="p-2 bg-slate-900 hover:bg-red-500/10 border border-slate-800 hover:border-red-500/30 text-slate-400 hover:text-red-400 rounded-xl transition duration-150"
                      title="試合データを削除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="flex items-center gap-2">
                      {isFinished ? (
                        <span className="text-xs font-semibold text-orange-500 group-hover:text-orange-400 flex items-center gap-1 transition">
                          結果を確認 <Eye className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-emerald-400 group-hover:text-emerald-300 flex items-center gap-1 transition">
                          記録を再開 <Play className="w-3.5 h-3.5 fill-current" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
