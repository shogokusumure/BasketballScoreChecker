import React, { useState } from 'react';
import { Plus, Trash2, ArrowLeft, Play } from 'lucide-react';
import type { Player, GameDetail } from '../types';
import { saveGameDetail } from '../utils/storage';

type Props = {
  onNavigate: (screen: 'DASHBOARD' | 'SETUP' | 'GAME' | 'RESULT', gameId?: string) => void;
  onStartGame: (gameId: string) => void;
};

type FormPlayer = {
  number: string;
  name: string;
};

export const SetupScreen: React.FC<Props> = ({ onNavigate, onStartGame }) => {
  const [homeName, setHomeName] = useState('ホームチーム');
  const [awayName, setAwayName] = useState('アウェイチーム');
  const [error, setError] = useState<string | null>(null);

  const [homePlayers, setHomePlayers] = useState<FormPlayer[]>([
    { number: '4', name: 'ホーム選手 1' },
    { number: '5', name: 'ホーム選手 2' },
    { number: '6', name: 'ホーム選手 3' },
    { number: '7', name: 'ホーム選手 4' },
    { number: '8', name: 'ホーム選手 5' },
  ]);

  const [awayPlayers, setAwayPlayers] = useState<FormPlayer[]>([
    { number: '4', name: 'アウェイ選手 1' },
    { number: '5', name: 'アウェイ選手 2' },
    { number: '6', name: 'アウェイ選手 3' },
    { number: '7', name: 'アウェイ選手 4' },
    { number: '8', name: 'アウェイ選手 5' },
  ]);

  const handleAddPlayer = (team: 'home' | 'away') => {
    const newPlayer = { number: '', name: '' };
    if (team === 'home') {
      setHomePlayers([...homePlayers, newPlayer]);
    } else {
      setAwayPlayers([...awayPlayers, newPlayer]);
    }
  };

  const handleRemovePlayer = (team: 'home' | 'away', index: number) => {
    if (team === 'home') {
      if (homePlayers.length <= 1) {
        setError('チームには最低1名の選手が必要です。');
        return;
      }
      setHomePlayers(homePlayers.filter((_, i) => i !== index));
    } else {
      if (awayPlayers.length <= 1) {
        setError('チームには最低1名の選手が必要です。');
        return;
      }
      setAwayPlayers(awayPlayers.filter((_, i) => i !== index));
    }
  };

  const handlePlayerChange = (
    team: 'home' | 'away',
    index: number,
    field: keyof FormPlayer,
    value: string
  ) => {
    setError(null);
    if (team === 'home') {
      const updated = [...homePlayers];
      updated[index] = { ...updated[index], [field]: value };
      setHomePlayers(updated);
    } else {
      const updated = [...awayPlayers];
      updated[index] = { ...updated[index], [field]: value };
      setAwayPlayers(updated);
    }
  };

  const handleStart = () => {
    // 1. バリデーション
    if (!homeName.trim()) {
      setError('ホームのチーム名を入力してください。');
      return;
    }
    if (!awayName.trim()) {
      setError('アウェイのチーム名を入力してください。');
      return;
    }

    // 選手データの空チェックと背番号重複チェック
    const validateTeam = (players: FormPlayer[], teamTitle: string) => {
      const numbers = new Set<string>();
      for (let i = 0; i < players.length; i++) {
        const p = players[i];
        if (!p.number.trim() || !p.name.trim()) {
          return `${teamTitle}の選手 #${i + 1} の背番号と名前を両方入力してください。`;
        }
        if (numbers.has(p.number.trim())) {
          return `${teamTitle}で背番号「${p.number.trim()}」が重複しています。`;
        }
        numbers.add(p.number.trim());
      }
      return null;
    };

    const homeError = validateTeam(homePlayers, 'ホームチーム');
    if (homeError) {
      setError(homeError);
      return;
    }

    const awayError = validateTeam(awayPlayers, 'アウェイチーム');
    if (awayError) {
      setError(awayError);
      return;
    }

    // 2. データの構築
    const gameId = `game_${Date.now()}`;
    const formattedHomePlayers: Player[] = homePlayers.map((p, idx) => ({
      id: `h_${Date.now()}_${idx}`,
      number: p.number.trim(),
      name: p.name.trim(),
    }));

    const formattedAwayPlayers: Player[] = awayPlayers.map((p, idx) => ({
      id: `a_${Date.now()}_${idx}`,
      number: p.number.trim(),
      name: p.name.trim(),
    }));

    const detail: GameDetail = {
      gameId,
      currentPeriod: 1,
      teams: {
        home: {
          name: homeName.trim(),
          players: formattedHomePlayers,
        },
        away: {
          name: awayName.trim(),
          players: formattedAwayPlayers,
        },
      },
      actionLogs: [],
    };

    // 3. LocalStorageへの書き込み
    saveGameDetail(detail, 'IN_PROGRESS');

    // 4. 画面遷移
    onStartGame(gameId);
  };

  const renderTeamForm = (
    team: 'home' | 'away',
    teamName: string,
    setTeamName: (name: string) => void,
    players: FormPlayer[],
    colorClass: string,
    focusColorClass: string
  ) => {
    const isHome = team === 'home';
    return (
      <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800/80 rounded-2xl p-6 flex flex-col gap-6 shadow-xl relative overflow-hidden">
        {/* Visual indicator bar at the top */}
        <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${colorClass}`} />
        
        <div>
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
            {isHome ? 'ホーム チーム名' : 'アウェイ チーム名'}
          </label>
          <input
            type="text"
            value={teamName}
            onChange={(e) => {
              setError(null);
              setTeamName(e.target.value);
            }}
            placeholder={isHome ? '湘北' : '陵南'}
            className={`w-full bg-slate-950/80 border border-slate-800 text-slate-100 rounded-xl px-4 py-3 text-lg font-semibold focus:outline-none focus:border-transparent focus:ring-2 ${focusColorClass} transition duration-200`}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              登録選手
            </label>
            <button
              type="button"
              onClick={() => handleAddPlayer(team)}
              className="text-xs bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 text-slate-300 hover:text-white rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5" /> 選手追加
            </button>
          </div>

          <div className="flex flex-col gap-3 max-h-[380px] overflow-y-auto pr-1">
            {players.map((player, index) => (
              <div key={index} className="flex gap-2.5 items-center">
                <input
                  type="text"
                  maxLength={4}
                  value={player.number}
                  onChange={(e) => handlePlayerChange(team, index, 'number', e.target.value)}
                  placeholder="No."
                  className={`w-16 text-center bg-slate-950/80 border border-slate-850 text-slate-100 rounded-xl px-2 py-2.5 focus:outline-none focus:ring-2 ${focusColorClass} transition`}
                />
                <input
                  type="text"
                  value={player.name}
                  onChange={(e) => handlePlayerChange(team, index, 'name', e.target.value)}
                  placeholder={`選手 #${index + 1}`}
                  className={`flex-1 bg-slate-950/80 border border-slate-850 text-slate-100 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 ${focusColorClass} transition`}
                />
                <button
                  type="button"
                  onClick={() => handleRemovePlayer(team, index)}
                  className="p-2.5 bg-slate-800/40 hover:bg-red-500/10 border border-slate-800 hover:border-red-500/30 text-slate-400 hover:text-red-400 rounded-xl transition duration-150"
                  title="削除"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6">
      {/* Top action bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => onNavigate('DASHBOARD')}
          className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-semibold transition"
        >
          <ArrowLeft className="w-4 h-4" /> 戻る
        </button>
        <h2 className="text-xl font-bold tracking-tight text-slate-200">新規試合の登録</h2>
        <div className="w-20" /> {/* Spacer to balance Back button */}
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3.5 rounded-xl text-sm font-medium flex items-center gap-2 animate-pulse">
          <span>⚠️ {error}</span>
        </div>
      )}

      {/* Forms Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {renderTeamForm(
          'home',
          homeName,
          setHomeName,
          homePlayers,
          'from-blue-600 to-indigo-500',
          'focus:ring-indigo-500'
        )}
        {renderTeamForm(
          'away',
          awayName,
          setAwayName,
          awayPlayers,
          'from-red-600 to-orange-500',
          'focus:ring-orange-500'
        )}
      </div>

      {/* Start Button */}
      <div className="flex justify-center mt-4">
        <button
          onClick={handleStart}
          className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 font-bold text-lg px-10 py-4.5 rounded-2xl flex items-center gap-2.5 shadow-xl shadow-orange-500/10 hover:shadow-orange-500/20 hover:scale-[1.02] transition-all duration-200"
        >
          <Play className="w-5 h-5 fill-current" /> 試合を開始する
        </button>
      </div>
    </div>
  );
};
