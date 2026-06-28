import React, { useEffect, useState } from 'react';
import { ArrowLeft, RotateCcw, ChevronRight, ChevronLeft, CheckCircle, Award, ListFilter, X } from 'lucide-react';
import type { GameDetail, ActionLog, Player, ActionType } from '../types';
import { getGameDetail, saveGameDetail, calculateScores } from '../utils/storage';

type Props = {
  gameId: string;
  onNavigate: (screen: 'DASHBOARD' | 'SETUP' | 'GAME' | 'RESULT', gameId?: string) => void;
};

export const GameScreen: React.FC<Props> = ({ gameId, onNavigate }) => {
  const [detail, setDetail] = useState<GameDetail | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<{ team: 'home' | 'away'; playerId: string } | null>(null);

  // データの読み込み
  useEffect(() => {
    const data = getGameDetail(gameId);
    if (!data) {
      alert('ゲームデータが見つかりません。');
      onNavigate('DASHBOARD');
      return;
    }
    setDetail(data);
  }, [gameId]);

  if (!detail) {
    return <div className="text-center py-12 text-slate-400">読み込み中...</div>;
  }

  const { homeScore, awayScore } = calculateScores(detail.actionLogs);

  // クォーターごとの得点を集計
  const getPeriodScores = (team: 'home' | 'away') => {
    const scores: { [key: number]: number } = {};
    // 最大Qは現在のQか、あるいは4（通常の試合クォーター数）のうち大きい方まで用意する
    const maxPeriod = Math.max(4, detail.currentPeriod);
    
    for (let p = 1; p <= maxPeriod; p++) {
      scores[p] = detail.actionLogs
        .filter((log) => log.team === team && log.period === p)
        .reduce((sum, log) => sum + log.points, 0);
    }
    return scores;
  };

  const homePeriodScores = getPeriodScores('home');
  const awayPeriodScores = getPeriodScores('away');
  const maxPeriodDisplay = Math.max(4, detail.currentPeriod);
  const periods = Array.from({ length: maxPeriodDisplay }, (_, i) => i + 1);

  // 選手選択
  const handleSelectPlayer = (team: 'home' | 'away', playerId: string) => {
    if (selectedPlayer && selectedPlayer.team === team && selectedPlayer.playerId === playerId) {
      // すでに選択されている場合は解除
      setSelectedPlayer(null);
    } else {
      setSelectedPlayer({ team, playerId });
    }
  };

  // 得点アクションの実行
  const handleAction = (type: ActionType, points: number) => {
    if (!selectedPlayer) return;

    const newLog: ActionLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      period: detail.currentPeriod,
      timestamp: Date.now(),
      team: selectedPlayer.team,
      playerId: selectedPlayer.playerId,
      type,
      points,
    };

    const updatedDetail: GameDetail = {
      ...detail,
      actionLogs: [...detail.actionLogs, newLog],
    };

    setDetail(updatedDetail);
    saveGameDetail(updatedDetail);
    setSelectedPlayer(null); // 入力後は選択解除
  };

  // 1手戻る (Undo)
  const handleUndo = () => {
    if (detail.actionLogs.length === 0) return;

    const updatedLogs = detail.actionLogs.slice(0, -1);
    const updatedDetail: GameDetail = {
      ...detail,
      actionLogs: updatedLogs,
    };

    setDetail(updatedDetail);
    saveGameDetail(updatedDetail);
    setSelectedPlayer(null);
  };

  // クォーターの進行
  const handleNextPeriod = () => {
    const nextPeriod = detail.currentPeriod + 1;
    const updatedDetail: GameDetail = {
      ...detail,
      currentPeriod: nextPeriod,
    };
    setDetail(updatedDetail);
    saveGameDetail(updatedDetail);
  };

  // クォーターの巻き戻し
  const handlePrevPeriod = () => {
    if (detail.currentPeriod <= 1) return;
    const prevPeriod = detail.currentPeriod - 1;
    const updatedDetail: GameDetail = {
      ...detail,
      currentPeriod: prevPeriod,
    };
    setDetail(updatedDetail);
    saveGameDetail(updatedDetail);
  };

  // 試合終了
  const handleFinishGame = () => {
    if (confirm('この試合を終了しますか？終了すると、スタッツデータが確定し、これ以上の得点記録はできなくなります。')) {
      saveGameDetail(detail, 'FINISHED');
      onNavigate('RESULT', gameId);
    }
  };

  // プレイヤー情報の取得
  const getPlayerInfo = (team: 'home' | 'away', playerId: string): Player | undefined => {
    return detail.teams[team].players.find((p) => p.id === playerId);
  };

  // 最近のログ (逆順で最大5件)
  const recentLogs = [...detail.actionLogs]
    .reverse()
    .slice(0, 5);

  const getActionName = (type: ActionType) => {
    switch (type) {
      case 'FT': return 'フリースロー (1点)';
      case '2P': return '2ポイント (2点)';
      case '3P': return '3ポイント (3点)';
      case 'AND_ONE_2P': return 'バスケットカウント (2P+FT: 3点)';
      case 'AND_ONE_3P': return 'バスケットカウント (3P+FT: 4点)';
      default: return type;
    }
  };

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6 pb-32 lg:pb-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            if (confirm('ダッシュボードに戻りますか？現在の記録内容は保存されています。')) {
              onNavigate('DASHBOARD');
            }
          }}
          className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-semibold transition"
        >
          <ArrowLeft className="w-4 h-4" /> 中断して戻る
        </button>
        <div className="text-center">
          <span className="text-xs bg-orange-500/10 border border-orange-500/20 text-orange-400 px-3 py-1 rounded-full font-semibold">
            第 {detail.currentPeriod} クォーター
          </span>
        </div>
        <button
          onClick={handleFinishGame}
          className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-xl flex items-center gap-1.5 text-sm font-bold shadow-lg shadow-red-600/10 transition"
        >
          <CheckCircle className="w-4 h-4" /> 試合終了
        </button>
      </div>

      {/* Score Board Component */}
      <div className="bg-slate-950 border border-slate-900 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-32 h-32 rounded-full bg-blue-500/5 blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-32 h-32 rounded-full bg-red-500/5 blur-3xl pointer-events-none" />

        <div className="flex flex-col gap-6">
          {/* Main big numbers */}
          <div className="flex items-center justify-between px-4 sm:px-12">
            {/* Home team */}
            <div className="flex flex-col items-center w-[35%]">
              <h3 className="text-lg sm:text-xl font-black text-slate-200 truncate w-full text-center">
                {detail.teams.home.name}
              </h3>
              <span className="text-[10px] text-blue-500 font-bold uppercase tracking-widest mt-1">Home</span>
            </div>

            {/* Score */}
            <div className="flex items-center gap-4 sm:gap-8 justify-center w-[30%] select-none">
              <span className="text-4xl sm:text-6xl font-black font-mono tracking-tight text-blue-400 drop-shadow-[0_0_10px_rgba(59,130,246,0.3)]">
                {String(homeScore).padStart(2, '0')}
              </span>
              <span className="text-slate-700 text-3xl font-extrabold">:</span>
              <span className="text-4xl sm:text-6xl font-black font-mono tracking-tight text-red-400 drop-shadow-[0_0_10px_rgba(239,68,68,0.3)]">
                {String(awayScore).padStart(2, '0')}
              </span>
            </div>

            {/* Away team */}
            <div className="flex flex-col items-center w-[35%]">
              <h3 className="text-lg sm:text-xl font-black text-slate-200 truncate w-full text-center">
                {detail.teams.away.name}
              </h3>
              <span className="text-[10px] text-red-500 font-bold uppercase tracking-widest mt-1">Away</span>
            </div>
          </div>

          {/* Running scores per Period */}
          <div className="overflow-x-auto border-t border-slate-900 pt-4">
            <table className="w-full text-center border-collapse">
              <thead>
                <tr className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                  <th className="py-2 text-left px-4 font-semibold text-slate-400 w-1/4">TEAM</th>
                  {periods.map((p) => (
                    <th key={p} className={`py-2 px-2 font-mono ${p === detail.currentPeriod ? 'text-orange-400 font-bold bg-orange-500/5 rounded-t-lg' : ''}`}>
                      {p <= 4 ? `${p}Q` : `OT${p - 4}`}
                    </th>
                  ))}
                  <th className="py-2 px-4 text-right text-slate-400">TOTAL</th>
                </tr>
              </thead>
              <tbody className="text-sm font-semibold">
                {/* Home */}
                <tr className="border-t border-slate-900/60">
                  <td className="py-3 text-left px-4 text-slate-300 font-bold">{detail.teams.home.name}</td>
                  {periods.map((p) => (
                    <td key={p} className={`py-3 px-2 font-mono text-slate-400 ${p === detail.currentPeriod ? 'bg-orange-500/5 text-blue-400 font-bold' : ''}`}>
                      {homePeriodScores[p] || 0}
                    </td>
                  ))}
                  <td className="py-3 px-4 text-right text-blue-400 font-black font-mono text-base">{homeScore}</td>
                </tr>
                {/* Away */}
                <tr className="border-t border-slate-900/40">
                  <td className="py-3 text-left px-4 text-slate-300 font-bold">{detail.teams.away.name}</td>
                  {periods.map((p) => (
                    <td key={p} className={`py-3 px-2 font-mono text-slate-400 ${p === detail.currentPeriod ? 'bg-orange-500/5 text-red-400 font-bold' : ''}`}>
                      {awayPeriodScores[p] || 0}
                    </td>
                  ))}
                  <td className="py-3 px-4 text-right text-red-400 font-black font-mono text-base">{awayScore}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Main interaction panels */}
      <div className="grid lg:grid-cols-12 gap-6">
        
        {/* Roster Selection - 7 Columns */}
        <div className="lg:col-span-7 flex flex-col gap-4 bg-slate-900/30 border border-slate-900 rounded-3xl p-5 backdrop-blur-sm">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            <Award className="w-4 h-4 text-orange-500" /> 得点選手を選択
          </h4>
          
          <div className="grid sm:grid-cols-2 gap-4">
            {/* Home Roster */}
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-bold text-blue-500 tracking-wider px-1">HOME Roster</span>
              <div className="flex flex-col gap-2">
                {detail.teams.home.players.map((p) => {
                  const isSelected = selectedPlayer?.team === 'home' && selectedPlayer?.playerId === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => handleSelectPlayer('home', p.id)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition duration-200 ${
                        isSelected
                          ? 'bg-blue-600/20 border-blue-500 text-white font-bold shadow-lg shadow-blue-500/10'
                          : 'bg-slate-950/60 border-slate-850 text-slate-300 hover:bg-slate-900 hover:border-slate-800'
                      }`}
                    >
                      <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs font-black border ${
                        isSelected 
                          ? 'bg-blue-500 text-slate-950 border-blue-400' 
                          : 'bg-slate-900 text-blue-400 border-slate-800'
                      }`}>
                        {p.number}
                      </span>
                      <span className="truncate flex-1 text-sm">{p.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Away Roster */}
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-bold text-red-500 tracking-wider px-1">AWAY Roster</span>
              <div className="flex flex-col gap-2">
                {detail.teams.away.players.map((p) => {
                  const isSelected = selectedPlayer?.team === 'away' && selectedPlayer?.playerId === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => handleSelectPlayer('away', p.id)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition duration-200 ${
                        isSelected
                          ? 'bg-red-600/20 border-red-500 text-white font-bold shadow-lg shadow-red-500/10'
                          : 'bg-slate-950/60 border-slate-850 text-slate-300 hover:bg-slate-900 hover:border-slate-800'
                      }`}
                    >
                      <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs font-black border ${
                        isSelected 
                          ? 'bg-red-500 text-slate-950 border-red-400' 
                          : 'bg-slate-900 text-red-400 border-slate-800'
                      }`}>
                        {p.number}
                      </span>
                      <span className="truncate flex-1 text-sm">{p.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Action Panel - 5 Columns (Desktop only) */}
        <div className="hidden lg:flex lg:col-span-5 flex-col gap-4">
          {/* Action trigger box */}
          <div className="bg-slate-900/30 border border-slate-900 rounded-3xl p-5 backdrop-blur-sm flex-1 flex flex-col gap-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">得点アクション</h4>
            
            {!selectedPlayer ? (
              <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-slate-850 rounded-2xl p-6 text-center text-slate-500">
                <p className="text-xs font-medium">ロスターから選手をタップして選択してください。選択後、得点ボタンが有効化されます。</p>
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-center gap-3">
                <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl mb-1 flex items-center gap-3">
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono text-xs font-black border ${
                    selectedPlayer.team === 'home' 
                      ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' 
                      : 'bg-red-500/10 text-red-400 border-red-500/20'
                  }`}>
                    {getPlayerInfo(selectedPlayer.team, selectedPlayer.playerId)?.number}
                  </span>
                  <span className="font-bold text-sm text-slate-200">
                    {getPlayerInfo(selectedPlayer.team, selectedPlayer.playerId)?.name}
                  </span>
                  <span className="text-[10px] text-slate-500 tracking-wider ml-auto uppercase font-semibold">
                    {selectedPlayer.team}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => handleAction('FT', 1)}
                    className="py-3.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 hover:border-amber-500/40 text-amber-400 hover:text-amber-300 rounded-2xl font-bold transition duration-150 text-sm"
                  >
                    FT (1点)
                  </button>
                  <button
                    onClick={() => handleAction('2P', 2)}
                    className="py-3.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/40 text-emerald-400 hover:text-emerald-300 rounded-2xl font-bold transition duration-150 text-sm"
                  >
                    2P (2点)
                  </button>
                  <button
                    onClick={() => handleAction('3P', 3)}
                    className="py-3.5 bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/20 hover:border-violet-500/40 text-violet-400 hover:text-violet-300 rounded-2xl font-bold transition duration-150 text-sm"
                  >
                    3P (3点)
                  </button>
                  <div /> {/* Grid spacer */}
                </div>

                <div className="border-t border-slate-850 pt-3 mt-1 flex flex-col gap-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">バスケットカウント (And-One)</span>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      onClick={() => handleAction('AND_ONE_2P', 3)}
                      className="py-3.5 bg-gradient-to-tr from-emerald-500/10 to-amber-500/10 border border-emerald-500/20 text-emerald-400 hover:text-emerald-300 rounded-2xl font-bold transition text-xs"
                    >
                      And-One 2P (3点)
                    </button>
                    <button
                      onClick={() => handleAction('AND_ONE_3P', 4)}
                      className="py-3.5 bg-gradient-to-tr from-violet-500/10 to-amber-500/10 border border-violet-500/20 text-violet-400 hover:text-violet-300 rounded-2xl font-bold transition text-xs"
                    >
                      And-One 3P (4点)
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Period progression, Undo controls */}
          <div className="bg-slate-900/30 border border-slate-900 rounded-3xl p-5 backdrop-blur-sm flex flex-col gap-3">
            <div className="flex flex-col gap-2.5">
              <button
                onClick={handleUndo}
                disabled={detail.actionLogs.length === 0}
                className="w-full py-3 bg-slate-950 hover:bg-slate-900 disabled:opacity-30 border border-slate-850 hover:border-slate-800 disabled:hover:bg-slate-950 disabled:hover:border-slate-850 text-slate-300 hover:text-white rounded-xl flex items-center justify-center gap-1.5 text-sm font-semibold transition"
              >
                <RotateCcw className="w-4 h-4" /> 1手戻る (Undo)
              </button>
              <div className="flex gap-2">
                <button
                  onClick={handlePrevPeriod}
                  disabled={detail.currentPeriod <= 1}
                  className="flex-1 py-3 bg-slate-950 hover:bg-slate-900 disabled:opacity-30 border border-slate-850 hover:border-slate-800 disabled:hover:bg-slate-950 disabled:hover:border-slate-850 text-slate-300 hover:text-white rounded-xl flex items-center justify-center gap-1 text-sm font-semibold transition"
                >
                  <ChevronLeft className="w-4 h-4" /> 前の Q へ戻る
                </button>
                <button
                  onClick={handleNextPeriod}
                  className="flex-1 py-3 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-white rounded-xl flex items-center justify-center gap-1 text-sm font-semibold transition"
                >
                  第 {detail.currentPeriod + 1} Qへ進む <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Period & Undo Panel (Visible on Mobile only) */}
        <div className="lg:hidden bg-slate-900/30 border border-slate-900 rounded-3xl p-5 backdrop-blur-sm flex flex-col gap-3">
          <button
            onClick={handleUndo}
            disabled={detail.actionLogs.length === 0}
            className="w-full py-3.5 bg-slate-950 hover:bg-slate-900 disabled:opacity-30 border border-slate-850 hover:border-slate-800 disabled:hover:bg-slate-950 disabled:hover:border-slate-850 text-slate-300 hover:text-white rounded-xl flex items-center justify-center gap-1.5 text-sm font-semibold transition"
          >
            <RotateCcw className="w-4 h-4" /> 1手戻る (Undo)
          </button>
          <div className="flex gap-2">
            <button
              onClick={handlePrevPeriod}
              disabled={detail.currentPeriod <= 1}
              className="flex-1 py-3 bg-slate-950 hover:bg-slate-900 disabled:opacity-30 border border-slate-850 hover:border-slate-800 disabled:hover:bg-slate-950 disabled:hover:border-slate-850 text-slate-300 hover:text-white rounded-xl flex items-center justify-center gap-1 text-sm font-semibold transition"
            >
              <ChevronLeft className="w-4 h-4" /> 前の Q
            </button>
            <button
              onClick={handleNextPeriod}
              className="flex-1 py-3 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-white rounded-xl flex items-center justify-center gap-1 text-sm font-semibold transition"
            >
              第 {detail.currentPeriod + 1} Q <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Log Feed Timeline */}
      <div className="bg-slate-900/20 border border-slate-900 rounded-3xl p-5 backdrop-blur-sm">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3.5 flex items-center gap-2">
          <ListFilter className="w-4 h-4 text-slate-500" /> 直近の記録ログ (最新5件)
        </h4>

        {detail.actionLogs.length === 0 ? (
          <p className="text-xs text-slate-500 italic px-1">ログはまだありません。得点を記録するとここに表示されます。</p>
        ) : (
          <div className="flex flex-col gap-2.5">
            {recentLogs.map((log) => {
              const player = getPlayerInfo(log.team, log.playerId);
              const isHome = log.team === 'home';
              return (
                <div key={log.id} className="flex items-center justify-between bg-slate-950/40 border border-slate-900/60 rounded-xl px-4 py-2.5 text-xs text-slate-300">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-slate-500">[{log.period}Q]</span>
                    <span className={`w-6 h-6 rounded-md flex items-center justify-center font-mono text-[10px] font-black border ${
                      isHome ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'
                    }`}>
                      {player?.number}
                    </span>
                    <span className="font-semibold text-slate-200">{player?.name}</span>
                    <span className="text-slate-500">({isHome ? detail.teams.home.name : detail.teams.away.name})</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-slate-400">{getActionName(log.type)}</span>
                    <span className={`font-mono font-black ${isHome ? 'text-blue-400' : 'text-red-400'}`}>
                      +{log.points}点
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Action Panel (Mobile only) */}
      {selectedPlayer && (
        <div className="fixed lg:hidden bottom-0 left-0 right-0 z-50 bg-slate-950/95 backdrop-blur-md border-t border-slate-900 p-4 pb-8 shadow-[0_-10px_35px_rgba(0,0,0,0.8)] animate-in slide-in-from-bottom duration-300">
          <div className="max-w-md mx-auto flex flex-col gap-3">
            {/* Header: Selected Player Info */}
            <div className="flex items-center gap-3">
              <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs font-black border ${
                selectedPlayer.team === 'home' 
                  ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' 
                  : 'bg-red-500/10 text-red-400 border-red-500/20'
              }`}>
                {getPlayerInfo(selectedPlayer.team, selectedPlayer.playerId)?.number}
              </span>
              <div>
                <span className="font-bold text-sm text-slate-200 block leading-tight">
                  {getPlayerInfo(selectedPlayer.team, selectedPlayer.playerId)?.name}
                </span>
                <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase block mt-0.5">
                  {selectedPlayer.team === 'home' ? detail.teams.home.name : detail.teams.away.name}
                </span>
              </div>
              
              <button 
                type="button" 
                onClick={() => setSelectedPlayer(null)}
                className="ml-auto p-2 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-xl transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Direct Score Buttons */}
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleAction('FT', 1)}
                className="py-3 bg-amber-500/10 active:bg-amber-500/20 border border-amber-500/20 active:border-amber-500/40 text-amber-400 active:text-amber-300 rounded-xl font-bold text-xs transition"
              >
                FT (1点)
              </button>
              <button
                onClick={() => handleAction('2P', 2)}
                className="py-3 bg-emerald-500/10 active:bg-emerald-500/20 border border-emerald-500/20 active:border-emerald-500/40 text-emerald-400 active:text-emerald-300 rounded-xl font-bold text-xs transition"
              >
                2P (2点)
              </button>
              <button
                onClick={() => handleAction('3P', 3)}
                className="py-3 bg-violet-500/10 active:bg-violet-500/20 border border-violet-500/20 active:border-violet-500/40 text-violet-400 active:text-violet-300 rounded-xl font-bold text-xs transition"
              >
                3P (3点)
              </button>
            </div>

            {/* And-One Buttons */}
            <div className="grid grid-cols-2 gap-2 mt-0.5">
              <button
                onClick={() => handleAction('AND_ONE_2P', 3)}
                className="py-2.5 bg-gradient-to-tr from-emerald-500/10 to-amber-500/10 active:from-emerald-500/20 active:to-amber-500/20 border border-emerald-500/20 text-emerald-400 active:text-emerald-300 rounded-xl font-bold text-[10px] transition"
              >
                And-One 2P (3点)
              </button>
              <button
                onClick={() => handleAction('AND_ONE_3P', 4)}
                className="py-2.5 bg-gradient-to-tr from-violet-500/10 to-amber-500/10 active:from-violet-500/20 active:to-amber-500/20 border border-violet-500/20 text-violet-400 active:text-violet-300 rounded-xl font-bold text-[10px] transition"
              >
                And-One 3P (4点)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
