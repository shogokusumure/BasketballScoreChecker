import { useState } from 'react';
import { DashboardScreen } from './components/DashboardScreen';
import { SetupScreen } from './components/SetupScreen';
import { GameScreen } from './components/GameScreen';
import { ResultScreen } from './components/ResultScreen';
import { Trophy, Activity } from 'lucide-react';

type Screen = 'DASHBOARD' | 'SETUP' | 'GAME' | 'RESULT';

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('DASHBOARD');
  const [currentGameId, setCurrentGameId] = useState<string | null>(null);

  const handleNavigate = (screen: Screen, gameId?: string) => {
    setCurrentScreen(screen);
    if (gameId) {
      setCurrentGameId(gameId);
    }
  };

  const handleStartGame = (gameId: string) => {
    setCurrentGameId(gameId);
    setCurrentScreen('GAME');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-orange-500 selection:text-white">
      {/* Background Gradients for Premium Aesthetics */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[40%] -left-[20%] w-[80%] h-[80%] rounded-full bg-orange-600/10 blur-[120px]" />
        <div className="absolute -bottom-[40%] -right-[20%] w-[80%] h-[80%] rounded-full bg-violet-600/10 blur-[120px]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/70 border-b border-slate-900 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div 
            onClick={() => handleNavigate('DASHBOARD')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="p-2.5 bg-gradient-to-tr from-orange-500 to-amber-400 rounded-xl shadow-lg shadow-orange-500/20 group-hover:scale-105 transition-all duration-300">
              <Activity className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent m-0 leading-none">
                Court Side
              </h1>
              <span className="text-xs text-orange-500 font-semibold tracking-wider uppercase">Stats Checker</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs bg-slate-900 border border-slate-800 text-slate-400 px-3 py-1 rounded-full flex items-center gap-1.5 font-medium">
              <Trophy className="w-3.5 h-3.5 text-amber-500" /> Local Storage DB
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative z-10 py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          {currentScreen === 'DASHBOARD' && (
            <DashboardScreen onNavigate={handleNavigate} />
          )}
          {currentScreen === 'SETUP' && (
            <SetupScreen onNavigate={handleNavigate} onStartGame={handleStartGame} />
          )}
          {currentScreen === 'GAME' && currentGameId && (
            <GameScreen gameId={currentGameId} onNavigate={handleNavigate} />
          )}
          {currentScreen === 'RESULT' && currentGameId && (
            <ResultScreen gameId={currentGameId} onNavigate={handleNavigate} />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500 relative z-10">
        <p>© 2026 Court Side. Designed for Basketball Enthusiasts.</p>
      </footer>
    </div>
  );
}

export default App;
