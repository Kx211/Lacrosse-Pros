
import React, { useState } from 'react';
import { Trophy, Play, Settings, ShieldCheck, Key, ShieldAlert } from 'lucide-react';

interface MainMenuProps {
  onPlay: () => void;
  onSettings: () => void;
  onLeaderboard: () => void;
  onDevAuth: (name: string, isTesterTrap?: boolean) => void;
  onTesterAuth: () => void;
  isAlphaTester: boolean;
}

const DEV_CODES: Record<string, string> = {
  "0182": "Evan D",
  "0116": "Kaeden R",
  "1199": "Kay R",
  "1007": "Carson D"
};

const MainMenu: React.FC<MainMenuProps> = ({ onPlay, onSettings, onLeaderboard, onDevAuth, onTesterAuth, isAlphaTester }) => {
  const [rightCode, setRightCode] = useState('');
  const [leftCode, setLeftCode] = useState('');

  const handleRightCode = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setRightCode(val);
    if (val === "0138") {
      onDevAuth("", true); // Tester trap logic
      setRightCode('');
    } else if (DEV_CODES[val]) {
      onDevAuth(DEV_CODES[val]);
      setRightCode('');
    }
  };

  const handleLeftCode = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLeftCode(val);
    if (val === "0138") {
      onTesterAuth();
      setLeftCode('');
    }
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0">
        <img 
          src="https://t3.ftcdn.net/jpg/05/98/11/88/360_F_598118843_JhVf532NsdzhvmX1ldmrreaxJulMRcuB.jpg" 
          className="w-full h-full object-cover opacity-40 scale-110 animate-[pulse_10s_infinite]"
          alt="Stadium"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/60" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center px-4">
        <div className="mb-2 flex items-center gap-2 text-blue-400 font-bold tracking-widest uppercase text-sm">
          <ShieldCheck size={16} /> Pro League Experience
          {isAlphaTester && <span className="ml-2 text-green-500 bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20 text-[10px]">ALPHA TESTER</span>}
        </div>
        <h1 className="text-7xl md:text-9xl font-black italic tracking-tighter text-white mb-12 drop-shadow-2xl uppercase">
          Lacrosse<span className="text-blue-500">PRO</span>
        </h1>

        <div className="flex flex-col gap-4 w-72">
          <button onClick={onPlay} className="group relative bg-white text-black font-bold py-4 px-8 rounded-full flex items-center justify-center gap-2 hover:bg-blue-500 hover:text-white transition-all transform hover:scale-105 active:scale-95 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Play size={20} className="relative z-10" />
            <span className="relative z-10 text-xl">PLAY NOW</span>
          </button>
          <button onClick={onLeaderboard} className="bg-white/5 backdrop-blur-md text-white border border-white/10 font-bold py-3 px-8 rounded-full flex items-center justify-center gap-2 hover:bg-white/20 transition-all active:scale-95">
            <Trophy size={18} />
            <span>LEADERBOARD</span>
          </button>
          <button onClick={onSettings} className="bg-white/5 backdrop-blur-md text-white border border-white/10 font-bold py-3 px-8 rounded-full flex items-center justify-center gap-2 hover:bg-white/20 transition-all active:scale-95">
            <Settings size={18} />
            <span>SETTINGS</span>
          </button>
        </div>
      </div>

      {/* Tester Code Field (Left) */}
      <div className="absolute bottom-8 left-8 opacity-50 hover:opacity-100 transition-opacity">
        <div className="flex items-center gap-3 bg-black/40 backdrop-blur-lg px-4 py-2 rounded-xl border border-white/10">
          <ShieldAlert size={14} className="text-green-500/40" />
          <input 
            type="password"
            maxLength={4}
            placeholder="ALPHA CODE"
            value={leftCode}
            onChange={handleLeftCode}
            className="bg-transparent border-none outline-none font-black text-xs tracking-[0.4em] uppercase w-28 text-white placeholder:text-white/20"
          />
        </div>
      </div>

      {/* Dev Auth Field (Right) */}
      <div className="absolute bottom-8 right-8 opacity-50 hover:opacity-100 transition-opacity">
        <div className="flex items-center gap-3 bg-black/40 backdrop-blur-lg px-4 py-2 rounded-xl border border-white/10">
          <Key size={14} className="text-white/40" />
          <input 
            type="password"
            maxLength={4}
            placeholder="INPUT CODE"
            value={rightCode}
            onChange={handleRightCode}
            className="bg-transparent border-none outline-none font-black text-xs tracking-[0.4em] uppercase w-28 text-white placeholder:text-white/20"
          />
        </div>
      </div>
    </div>
  );
};

export default MainMenu;
