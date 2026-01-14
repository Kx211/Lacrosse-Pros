
import React, { useState, useCallback, useEffect, useRef } from 'react';
import MainMenu from './components/MainMenu';
import TeamPicker from './components/TeamPicker';
import NameEntry from './components/NameEntry';
import GameView from './components/GameView';
import HUD from './components/HUD';
import TermsOfUse from './components/TermsOfUse';
import InitialNameEntry from './components/InitialNameEntry';
import Settings from './components/Settings';
import Leaderboard from './components/Leaderboard';
import DevPanel from './components/DevPanel';
import GreenVeil from './components/GreenVeil';
import { GameState, Team, CustomPlayer, LeaderboardEntry, DebugOptions, DevChatMessage } from './types';
import { TEAMS } from './constants';
import { AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<GameState>('TERMS');
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team>(TEAMS[0]);
  const [opponentTeam, setOpponentTeam] = useState<Team>(TEAMS[4]);
  const [customPlayer, setCustomPlayer] = useState<CustomPlayer>({ name: 'Player', teammateNames: ['Schreiber', 'Fields', 'Baptiste', 'O\'Keefe'] });
  const [score, setScore] = useState({ player: 0, opponent: 0 });
  const [time, setTime] = useState(600);
  const [currentShotPower, setCurrentShotPower] = useState(0);
  const [paAnnouncement, setPaAnnouncement] = useState<string | null>(null);
  const [crowdExcitement, setCrowdExcitement] = useState(0);
  
  // Persistent Storage
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    const saved = localStorage.getItem('lax_leaderboard');
    return saved ? JSON.parse(saved) : [];
  });

  const [devChat, setDevChat] = useState<DevChatMessage[]>(() => {
    const saved = localStorage.getItem('lax_dev_chat');
    return saved ? JSON.parse(saved) : [];
  });

  // Dev & Tester Logic
  const [isDev, setIsDev] = useState(false);
  const [isAlphaTester, setIsAlphaTester] = useState(false);
  const [isLimpMode, setIsLimpMode] = useState(false); // Punishment state
  const [devName, setDevName] = useState('');
  const [wrongSideAttempts, setWrongSideAttempts] = useState(0);
  const [debugOptions, setDebugOptions] = useState<DebugOptions>({
    showFPS: false,
    showPing: false,
    showHitboxes: false
  });

  const ambientAudio = useRef<HTMLAudioElement | null>(null);
  const paTimer = useRef<number | null>(null);
  const whistleAudio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    localStorage.setItem('lax_leaderboard', JSON.stringify(leaderboard));
  }, [leaderboard]);

  useEffect(() => {
    localStorage.setItem('lax_dev_chat', JSON.stringify(devChat));
  }, [devChat]);

  const triggerPA = (text: string) => {
    setPaAnnouncement(text);
    if (paTimer.current) window.clearTimeout(paTimer.current);
    paTimer.current = window.setTimeout(() => setPaAnnouncement(null), 4000);
  };

  const updateStats = useCallback(() => {
    setLeaderboard(prev => {
      const existing = prev.find(p => p.name.toLowerCase() === customPlayer.name.toLowerCase());
      const timeElapsed = 600 - time;
      if (existing) {
        return prev.map(p => p.name.toLowerCase() === customPlayer.name.toLowerCase() ? {
          ...p,
          shotsMade: p.shotsMade + score.player,
          timePlayed: p.timePlayed + timeElapsed,
          lastPlayed: Date.now()
        } : p);
      } else {
        const newEntry: LeaderboardEntry = {
          id: Math.random().toString(36).substr(2, 9),
          name: customPlayer.name,
          shotsMade: score.player,
          timePlayed: timeElapsed,
          profilePic: `https://api.dicebear.com/7.x/avataaars/svg?seed=${customPlayer.name}`,
          lastPlayed: Date.now()
        };
        return [...prev, newEntry];
      }
    });
  }, [customPlayer.name, score.player, time]);

  const resetToMenu = () => {
    updateStats();
    setScore({ player: 0, opponent: 0 });
    setTime(600);
    setCurrentShotPower(0);
    setShowExitConfirm(false);
    if (ambientAudio.current) {
      ambientAudio.current.pause();
      ambientAudio.current.currentTime = 0;
    }
    setState('MENU');
  };

  const handleDevAuth = (name: string, isTesterTrap?: boolean) => {
    if (isTesterTrap) {
      if (wrongSideAttempts === 0) {
        setWrongSideAttempts(1);
        alert("UNAUTHORIZED ACCESS: USE TESTER PORTAL (LEFT)");
      } else {
        setState('GREEN_VEIL');
      }
      return;
    }
    setDevName(name);
    setIsDev(true);
    setState('DEV_PANEL');
  };

  const handleTesterAuth = () => {
    setIsAlphaTester(true);
    triggerPA("ALPHA TESTER CLEARANCE GRANTED.");
  };

  const handleGreenVeilRecovery = () => {
    setIsLimpMode(true);
    setWrongSideAttempts(0);
    setState('MENU');
    triggerPA("SYSTEM STABILITY: CRITICAL DAMAGE DETECTED.");
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-black text-white select-none">
      {state === 'TERMS' && <TermsOfUse onAccept={() => setState('INITIAL_NAME_ENTRY')} />}
      
      {state === 'INITIAL_NAME_ENTRY' && (
        <InitialNameEntry 
          onConfirm={(name) => {
            setCustomPlayer(prev => ({ ...prev, name }));
            setState('MENU');
          }} 
        />
      )}

      {state === 'MENU' && (
        <MainMenu 
          onPlay={() => setState('TEAM_SELECT')} 
          onSettings={() => setState('SETTINGS')} 
          onLeaderboard={() => setState('LEADERBOARD')}
          onDevAuth={handleDevAuth}
          onTesterAuth={handleTesterAuth}
          isAlphaTester={isAlphaTester}
        />
      )}

      {state === 'GREEN_VEIL' && (
        <GreenVeil onReset={handleGreenVeilRecovery} />
      )}

      {state === 'LEADERBOARD' && (
        <Leaderboard 
          entries={leaderboard} 
          onClose={() => setState('MENU')} 
          isDev={isDev}
          onOpenDev={() => setState('DEV_PANEL')}
        />
      )}

      {state === 'DEV_PANEL' && (
        <DevPanel 
          entries={leaderboard}
          devName={devName}
          chatMessages={devChat}
          debugOptions={debugOptions}
          onUpdateLeaderboard={setLeaderboard}
          onUpdateChat={setDevChat}
          onUpdateDebug={setDebugOptions}
          onClose={() => setState('MENU')}
        />
      )}

      {state === 'SETTINGS' && <Settings onClose={() => setState('MENU')} />}

      {state === 'TEAM_SELECT' && (
        <TeamPicker 
          onSelect={(team) => {
            setSelectedTeam(team);
            setState('NAME_ENTRY');
          }} 
          onBack={() => setState('MENU')}
          isAlphaTester={isAlphaTester}
        />
      )}

      {state === 'NAME_ENTRY' && (
        <NameEntry 
          initialPlayerName={customPlayer.name}
          onConfirm={(name, teammates) => {
            setCustomPlayer({ name, teammateNames: teammates });
            setState('FACEOFF');
          }}
          onBack={() => setState('TEAM_SELECT')}
        />
      )}

      {(state === 'GAME' || state === 'GOAL' || state === 'FACEOFF' || state === 'OUT_OF_BOUNDS') && (
        <>
          <GameView 
            gameState={state}
            playerTeam={selectedTeam} 
            opponentTeam={opponentTeam}
            customPlayer={customPlayer}
            score={score}
            time={time}
            crowdExcitement={crowdExcitement}
            isLimpMode={isLimpMode}
            onGoal={(isP) => {
              setScore(s => ({ player: isP ? s.player + 1 : s.player, opponent: !isP ? s.opponent + 1 : s.opponent }));
              setState('GOAL');
              setTimeout(() => setState('FACEOFF'), 3000);
            }}
            onSave={() => setCrowdExcitement(0.7)}
            onShotPowerChange={setCurrentShotPower}
            onOutOfBounds={(isP) => { setState('OUT_OF_BOUNDS'); setTimeout(() => setState('GAME'), 1500); }}
            onFaceoffWin={(win) => setState('GAME')}
          />
          <HUD 
            score={score} 
            time={time} 
            playerTeam={selectedTeam} 
            opponentTeam={opponentTeam} 
            shotPower={currentShotPower}
            playerName={customPlayer.name}
            paAnnouncement={paAnnouncement}
            isAlphaTester={isAlphaTester}
            isLimpMode={isLimpMode}
            debugOptions={debugOptions}
            onExitRequest={() => setShowExitConfirm(true)}
          />
        </>
      )}

      {showExitConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-slate-900 border border-white/10 p-8 rounded-3xl max-w-sm w-full text-center">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-2xl font-black uppercase italic mb-2">Exit Game?</h3>
            <p className="text-white/60 text-sm mb-8 font-bold">Your stats will be saved to the leaderboard.</p>
            <div className="flex flex-col gap-3">
              <button onClick={resetToMenu} className="w-full bg-red-600 py-3 rounded-xl font-black uppercase tracking-widest">Quit and Save</button>
              <button onClick={() => setShowExitConfirm(false)} className="w-full bg-white/10 py-3 rounded-xl font-black uppercase tracking-widest">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
