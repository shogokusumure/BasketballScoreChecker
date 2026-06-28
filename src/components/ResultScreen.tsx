import React, { useEffect, useState } from 'react';
import { ArrowLeft, Download, Share2, Award, Users, Calendar, Trophy } from 'lucide-react';
import type { GameDetail, Player } from '../types';
import { getGameDetail, calculateScores } from '../utils/storage';
import { domToPng } from 'modern-screenshot';

type Props = {
  gameId: string;
  onNavigate: (screen: 'DASHBOARD' | 'SETUP' | 'GAME' | 'RESULT', gameId?: string) => void;
};

type PlayerStats = {
  player: Player;
  periodScores: { [key: number]: number };
  ftCount: number;
  twoPtCount: number;
  threePtCount: number;
  totalPoints: number;
};

export const ResultScreen: React.FC<Props> = ({ gameId, onNavigate }) => {
  const [detail, setDetail] = useState<GameDetail | null>(null);
  const [activeTab, setActiveTab] = useState<'home' | 'away'>('home');
  const [isGenerating, setIsGenerating] = useState(false);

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
  const maxPeriodDisplay = Math.max(4, detail.currentPeriod);
  const periods = Array.from({ length: maxPeriodDisplay }, (_, i) => i + 1);

  // スタッツ集計
  const getPlayerStats = (team: 'home' | 'away'): PlayerStats[] => {
    return detail.teams[team].players.map((player) => {
      const playerLogs = detail.actionLogs.filter(
        (log) => log.team === team && log.playerId === player.id
      );

      const periodScores: { [key: number]: number } = {};
      for (let p = 1; p <= maxPeriodDisplay; p++) {
        periodScores[p] = playerLogs
          .filter((log) => log.period === p)
          .reduce((sum, log) => sum + log.points, 0);
      }

      const ftCount = playerLogs.filter(
        (log) => log.type === 'FT' || log.type === 'AND_ONE_2P' || log.type === 'AND_ONE_3P'
      ).length;

      const twoPtCount = playerLogs.filter(
        (log) => log.type === '2P' || log.type === 'AND_ONE_2P'
      ).length;

      const threePtCount = playerLogs.filter(
        (log) => log.type === '3P' || log.type === 'AND_ONE_3P'
      ).length;

      const totalPoints = playerLogs.reduce((sum, log) => sum + log.points, 0);

      return {
        player,
        periodScores,
        ftCount,
        twoPtCount,
        threePtCount,
        totalPoints,
      };
    });
  };

  const homeStats = getPlayerStats('home');
  const awayStats = getPlayerStats('away');

  const getLeadingScorer = (stats: PlayerStats[]): PlayerStats | null => {
    if (stats.length === 0) return null;
    return stats.reduce((prev, current) =>
      current.totalPoints > prev.totalPoints ? current : prev
      , stats[0]);
  };

  const homeLeader = getLeadingScorer(homeStats);
  const awayLeader = getLeadingScorer(awayStats);

  // 勝者チーム
  const winnerText = homeScore > awayScore
    ? detail.teams.home.name
    : awayScore > homeScore
      ? detail.teams.away.name
      : '引き分け';

  // クォーター別得点の集計 (ShareCard用)
  const getPeriodScores = (team: 'home' | 'away') => {
    const scores: { [key: number]: number } = {};
    for (let p = 1; p <= maxPeriodDisplay; p++) {
      scores[p] = detail.actionLogs
        .filter((log) => log.team === team && log.period === p)
        .reduce((sum, log) => sum + log.points, 0);
    }
    return scores;
  };
  const homePeriodScores = getPeriodScores('home');
  const awayPeriodScores = getPeriodScores('away');

  // 画像ダウンロードロジック
  const downloadResultImage = async () => {
    const element = document.getElementById('sns-share-card');
    if (!element) return;

    setIsGenerating(true);
    try {
      // 少し待機してDOMのレンダリングやフォントの読み込みを確実にする
      await new Promise((resolve) => setTimeout(resolve, 300));

      const dataUrl = await domToPng(element, {
        scale: 2, // 高解像度化
        backgroundColor: '#020617', // 背景色をslate-950に固定
      });

      const link = document.createElement('a');
      link.download = `Result_${detail.teams.home.name}_vs_${detail.teams.away.name}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Failed to generate image', error);
      alert('画像の生成中にエラーが発生しました。');
    } finally {
      setIsGenerating(false);
    }
  };

  const renderStatsTable = (stats: PlayerStats[]) => {
    return (
      <div className="overflow-x-auto bg-slate-900/30 border border-slate-900 rounded-2xl w-full">
        <table className="w-full min-w-max text-center border-collapse">
          <thead>
            <tr className="text-slate-500 text-[10px] font-bold uppercase tracking-wider border-b border-slate-900">
              <th className="py-3 text-left px-4 text-slate-400 font-semibold">No.</th>
              <th className="py-3 text-left px-2 text-slate-400 font-semibold">選手名</th>
              {periods.map((p) => (
                <th key={p} className="py-3 px-1.5 font-mono">{p}Q</th>
              ))}
              <th className="py-3 px-2 font-semibold text-slate-400">FT</th>
              <th className="py-3 px-2 font-semibold text-slate-400">2P</th>
              <th className="py-3 px-2 font-semibold text-slate-400">3P</th>
              <th className="py-3 px-4 text-right text-slate-400">TOTAL</th>
            </tr>
          </thead>
          <tbody className="text-sm font-semibold divide-y divide-slate-900/60">
            {stats.map(({ player, periodScores, ftCount, twoPtCount, threePtCount, totalPoints }) => (
              <tr key={player.id} className="hover:bg-slate-900/20 transition">
                <td className="py-3.5 text-left px-4 font-mono text-slate-400">{player.number}</td>
                <td className="py-3.5 text-left px-2 text-slate-200">{player.name}</td>
                {periods.map((p) => (
                  <td key={p} className="py-3.5 px-1.5 font-mono text-slate-400">
                    {periodScores[p] || 0}
                  </td>
                ))}
                <td className="py-3.5 px-2 font-mono text-slate-400">{ftCount}</td>
                <td className="py-3.5 px-2 font-mono text-slate-400">{twoPtCount}</td>
                <td className="py-3.5 px-2 font-mono text-slate-400">{threePtCount}</td>
                <td className="py-3.5 px-4 text-right text-orange-500 font-black font-mono text-base">{totalPoints}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6">
      {/* Top action bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => onNavigate('DASHBOARD')}
          className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-semibold transition"
        >
          <ArrowLeft className="w-4 h-4" /> ダッシュボードへ
        </button>
        <span className="text-xs bg-slate-900 border border-slate-800 text-slate-400 px-3 py-1 rounded-full font-semibold">
          試合結果レポート
        </span>
        <div className="w-24" /> {/* Spacer */}
      </div>

      {/* Main Grid: Left = Stats, Right = SNS Preview & download */}
      <div className="grid lg:grid-cols-12 gap-6">

        {/* Left Side: Stats (8 Columns) */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="bg-slate-900/30 border border-slate-900 rounded-3xl p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <Users className="w-4 h-4 text-orange-500" /> 個人スタッツ詳細
              </h4>

              {/* Roster switcher tabs */}
              <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-900 text-xs">
                <button
                  onClick={() => setActiveTab('home')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition ${activeTab === 'home'
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20'
                    : 'text-slate-400 hover:text-white'
                    }`}
                >
                  {detail.teams.home.name}
                </button>
                <button
                  onClick={() => setActiveTab('away')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition ${activeTab === 'away'
                    ? 'bg-red-600/20 text-red-400 border border-red-500/20'
                    : 'text-slate-400 hover:text-white'
                    }`}
                >
                  {detail.teams.away.name}
                </button>
              </div>
            </div>

            {activeTab === 'home' ? renderStatsTable(homeStats) : renderStatsTable(awayStats)}
          </div>

          {/* Leading scorer showcard */}
          <div className="grid sm:grid-cols-2 gap-4">
            {/* Home Leader */}
            <div className="bg-slate-900/30 border border-slate-900 rounded-2xl p-4 backdrop-blur-sm flex items-center gap-4">
              <div className="p-3 bg-blue-500/10 rounded-xl border border-blue-500/20">
                <Award className="w-6 h-6 text-blue-400" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest block">Home Scoring Leader</span>
                <span className="text-sm font-extrabold text-slate-200 block truncate mt-0.5">
                  {homeLeader ? `${homeLeader.player.name} (No.${homeLeader.player.number})` : '-'}
                </span>
                <span className="text-xs text-slate-400 font-mono mt-0.5 block">
                  得点: <span className="font-bold text-blue-400">{homeLeader?.totalPoints || 0} pt</span>
                </span>
              </div>
            </div>

            {/* Away Leader */}
            <div className="bg-slate-900/30 border border-slate-900 rounded-2xl p-4 backdrop-blur-sm flex items-center gap-4">
              <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/20">
                <Award className="w-6 h-6 text-red-400" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest block">Away Scoring Leader</span>
                <span className="text-sm font-extrabold text-slate-200 block truncate mt-0.5">
                  {awayLeader ? `${awayLeader.player.name} (No.${awayLeader.player.number})` : '-'}
                </span>
                <span className="text-xs text-slate-400 font-mono mt-0.5 block">
                  得点: <span className="font-bold text-red-400">{awayLeader?.totalPoints || 0} pt</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: SNS Card Preview & download (4 Columns) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="bg-slate-900/30 border border-slate-900 rounded-3xl p-5 backdrop-blur-sm flex flex-col gap-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Share2 className="w-4 h-4 text-orange-500" /> SNS用リザルトカード
            </h4>

            {/* Scale Preview Card container */}
            <div className="border border-slate-800 rounded-2xl bg-slate-950 p-3 overflow-hidden shadow-inner flex items-center justify-center">
              {/* Responsive preview using aspect-square */}
              <div className="w-full max-w-[280px] aspect-square rounded-xl bg-slate-950 border border-slate-900 p-4 flex flex-col justify-between relative text-slate-100 shadow-2xl">
                {/* Background visual detail */}
                <div className="absolute inset-0 bg-gradient-to-tr from-orange-500/5 via-transparent to-violet-500/5 rounded-xl pointer-events-none" />

                {/* Header */}
                <div className="text-center relative z-10">
                  <span className="text-[8px] font-black tracking-widest text-slate-500 uppercase">GAME RESULT</span>
                  <p className="text-[7px] text-slate-400 font-medium mt-0.5">
                    {new Date().toLocaleDateString('ja-JP')}
                  </p>
                </div>

                {/* Score section */}
                <div className="flex items-center justify-between px-2 relative z-10">
                  <div className="text-center w-[35%]">
                    <span className="text-[10px] font-bold text-slate-200 block truncate">{detail.teams.home.name}</span>
                    <span className="text-[7px] text-blue-500 font-bold uppercase tracking-wider block mt-0.5">Home</span>
                  </div>
                  <div className="text-center w-[30%]">
                    <span className="text-lg font-black font-mono tracking-tight text-white">
                      {homeScore}-{awayScore}
                    </span>
                  </div>
                  <div className="text-center w-[35%]">
                    <span className="text-[10px] font-bold text-slate-200 block truncate">{detail.teams.away.name}</span>
                    <span className="text-[7px] text-red-500 font-bold uppercase tracking-wider block mt-0.5">Away</span>
                  </div>
                </div>

                {/* Winner section */}
                <div className="text-center relative z-10">
                  <span className="inline-block text-[7px] bg-amber-500/10 border border-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full font-extrabold uppercase tracking-wide">
                    👑 Winner: {winnerText}
                  </span>
                </div>

                {/* Small Quarter Table */}
                <div className="border-t border-slate-900/80 pt-2 text-[7px] relative z-10">
                  <div className="grid grid-cols-6 text-center text-slate-500 font-bold mb-1">
                    <span className="text-left col-span-2">TEAM</span>
                    <span>1Q</span>
                    <span>2Q</span>
                    <span>3Q</span>
                    <span>4Q</span>
                  </div>
                  <div className="grid grid-cols-6 text-center text-slate-400 font-bold mb-0.5">
                    <span className="text-left text-slate-300 truncate col-span-2">{detail.teams.home.name}</span>
                    <span>{homePeriodScores[1] || 0}</span>
                    <span>{homePeriodScores[2] || 0}</span>
                    <span>{homePeriodScores[3] || 0}</span>
                    <span>{homePeriodScores[4] || 0}</span>
                  </div>
                  <div className="grid grid-cols-6 text-center text-slate-400 font-bold">
                    <span className="text-left text-slate-300 truncate col-span-2">{detail.teams.away.name}</span>
                    <span>{awayPeriodScores[1] || 0}</span>
                    <span>{awayPeriodScores[2] || 0}</span>
                    <span>{awayPeriodScores[3] || 0}</span>
                    <span>{awayPeriodScores[4] || 0}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action button */}
            <button
              onClick={downloadResultImage}
              disabled={isGenerating}
              className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-orange-500/10 hover:shadow-orange-500/20 disabled:opacity-50 transition duration-150 text-sm"
            >
              <Download className="w-4 h-4 stroke-[2.5]" />
              {isGenerating ? '生成中...' : '画像を保存する'}
            </button>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* HIDDEN 1080x1080 SNS Share Card for html2canvas generation */}
      {/* ================================================================= */}
      <div
        id="sns-share-card"
        className="fixed top-0 left-[-9999px] z-[-50] w-[1080px] h-[1080px] bg-slate-950 text-white p-16 flex flex-col justify-between box-border overflow-hidden select-none font-sans"
      >
        {/* Background Radial Gradients */}
        <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-900 to-slate-950 pointer-events-none" />
        <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] rounded-full bg-orange-600/15 blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-violet-600/15 blur-[120px] pointer-events-none" />

        {/* Header */}
        <div className="text-center relative z-10 flex flex-col items-center gap-2">
          <span className="text-xs bg-slate-900 border border-slate-800 text-orange-500 px-4 py-1.5 rounded-full font-black tracking-widest uppercase">
            GAME RESULT
          </span>
          <h1 className="text-3xl font-black mt-2 bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent tracking-tight">
            COURT SIDE STATS
          </h1>
          <p className="text-sm font-semibold text-slate-400 flex items-center gap-1.5 mt-1">
            <Calendar className="w-4 h-4 text-slate-500" />
            {new Date().toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Score section */}
        <div className="flex items-center justify-between px-16 relative z-10">
          {/* Home Team */}
          <div className="flex flex-col items-center w-[35%] gap-2">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 shadow-xl shadow-blue-500/10 flex items-center justify-center border border-blue-400/20">
              <span className="text-3xl font-black text-white">{detail.teams.home.name.charAt(0)}</span>
            </div>
            <span className="text-3xl font-black text-slate-100 mt-2 truncate w-full text-center">{detail.teams.home.name}</span>
            <span className="text-xs text-blue-500 font-bold uppercase tracking-widest">Home Team</span>
          </div>

          {/* Score Numbers */}
          <div className="flex items-center gap-8 justify-center w-[30%]">
            <span className="text-8xl font-black font-mono text-blue-400 drop-shadow-[0_0_15px_rgba(59,130,246,0.4)]">
              {homeScore}
            </span>
            <span className="text-slate-700 text-5xl font-black">:</span>
            <span className="text-8xl font-black font-mono text-red-400 drop-shadow-[0_0_15px_rgba(239,68,68,0.4)]">
              {awayScore}
            </span>
          </div>

          {/* Away Team */}
          <div className="flex flex-col items-center w-[35%] gap-2">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-red-600 to-orange-500 shadow-xl shadow-red-500/10 flex items-center justify-center border border-red-400/20">
              <span className="text-3xl font-black text-white">{detail.teams.away.name.charAt(0)}</span>
            </div>
            <span className="text-3xl font-black text-slate-100 mt-2 truncate w-full text-center">{detail.teams.away.name}</span>
            <span className="text-xs text-red-500 font-bold uppercase tracking-widest">Away Team</span>
          </div>
        </div>

        {/* Winner Tag */}
        <div className="text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 text-amber-400 px-6 py-2.5 rounded-full text-base font-extrabold shadow-lg shadow-orange-500/5">
            <Trophy className="w-5 h-5 text-amber-400 fill-current" />
            WINNER: {winnerText}
          </div>
        </div>

        {/* Bottom Details Grid: Quarter scores & Leaders */}
        <div className="grid grid-cols-2 gap-8 relative z-10 border-t border-slate-900 pt-8">

          {/* Quarter Score Table */}
          <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 flex flex-col gap-4">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Quarter Scores</span>
            <table className="w-full text-center border-collapse">
              <thead>
                <tr className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                  <th className="py-2 text-left text-slate-400 font-semibold w-1/3">TEAM</th>
                  <th>1Q</th>
                  <th>2Q</th>
                  <th>3Q</th>
                  <th>4Q</th>
                  <th className="text-right text-slate-400">TOT</th>
                </tr>
              </thead>
              <tbody className="text-sm font-semibold divide-y divide-slate-900/60">
                <tr className="text-slate-300">
                  <td className="py-3.5 text-left text-slate-200">{detail.teams.home.name}</td>
                  <td>{homePeriodScores[1] || 0}</td>
                  <td>{homePeriodScores[2] || 0}</td>
                  <td>{homePeriodScores[3] || 0}</td>
                  <td>{homePeriodScores[4] || 0}</td>
                  <td className="text-right text-blue-400 font-black font-mono">{homeScore}</td>
                </tr>
                <tr className="text-slate-300">
                  <td className="py-3.5 text-left text-slate-200">{detail.teams.away.name}</td>
                  <td>{awayPeriodScores[1] || 0}</td>
                  <td>{awayPeriodScores[2] || 0}</td>
                  <td>{awayPeriodScores[3] || 0}</td>
                  <td>{awayPeriodScores[4] || 0}</td>
                  <td className="text-right text-red-400 font-black font-mono">{awayScore}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Leading Scorers */}
          <div className="flex flex-col gap-4">
            {/* Home scorer leader */}
            <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-4.5 flex items-center gap-4">
              <div className="p-2.5 bg-blue-500/10 rounded-xl border border-blue-500/20">
                <Award className="w-6 h-6 text-blue-400" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest block">Home Scoring Leader</span>
                <span className="text-sm font-extrabold text-slate-200 truncate block mt-0.5">
                  {homeLeader ? `${homeLeader.player.name} (No.${homeLeader.player.number})` : '-'}
                </span>
                <span className="text-xs text-slate-400 font-mono mt-0.5 block">
                  得点: <span className="font-bold text-blue-400">{homeLeader?.totalPoints || 0} pt</span>
                </span>
              </div>
            </div>

            {/* Away scorer leader */}
            <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-4.5 flex items-center gap-4">
              <div className="p-2.5 bg-red-500/10 rounded-xl border border-red-500/20">
                <Award className="w-6 h-6 text-red-400" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest block">Away Scoring Leader</span>
                <span className="text-sm font-extrabold text-slate-200 truncate block mt-0.5">
                  {awayLeader ? `${awayLeader.player.name} (No.${awayLeader.player.number})` : '-'}
                </span>
                <span className="text-xs text-slate-400 font-mono mt-0.5 block">
                  得点: <span className="font-bold text-red-400">{awayLeader?.totalPoints || 0} pt</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer brand info in share card */}
        <div className="text-center text-[10px] text-slate-600 border-t border-slate-900 pt-6 relative z-10 flex items-center justify-between">
          <span>COURT SIDE STATS APPLICATION</span>
          <span>© 2026 COURT SIDE</span>
        </div>
      </div>
    </div>
  );
};
