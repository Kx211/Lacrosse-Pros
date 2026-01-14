
import React, { useState, useEffect } from 'react';
import { Team, DebugOptions } from '../types';
import { LogOut, Activity, Wifi, Cpu, AlertTriangle } from 'lucide-react';

interface HUDProps {
  score: { player: number; opponent: number };
  time: number;
  playerTeam: Team;
  opponentTeam: Team;
  shotPower: number;
  playerName: string;
  paAnnouncement: string | null;
  isFaceoff?: boolean;
  isAlphaTester?: boolean;
  isLimpMode?: boolean;
  debugOptions: DebugOptions;
  onExitRequest: () => void;
}

const HUD: React.FC<HUDProps> = ({ score, time, playerTeam, opponentTeam, shotPower, playerName, paAnnouncement, isFaceoff, isAlphaTester, isLimpMode, debugOptions, onExitRequest }) => {
  const [fps, setFps] = useState(60);
  const [ping, setPing] = useState(24);

  useEffect(() => {
    if (isLimpMode) {
      setFps(2);
      setPing(1000);
      return;
    }

    if (debugOptions.showFPS) {
      let frameCount = 0;
      let lastTime = performance.now();
      const loop = () => {
        frameCount++;
        const now = performance.now();
        if (now - lastTime >= 1000) {
          setFps(frameCount);
          frameCount = 0;
          lastTime = now;
        }
        requestAnimationFrame(loop);
      };
      const id = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(id);
    }
  }, [debugOptions.showFPS, isLimpMode]);

  useEffect(() => {
    if (isLimpMode) return;
    
    if (debugOptions.showPing) {
      const interval = setInterval(() => {
        setPing(Math.floor(20 + Math.random() * 15));
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [debugOptions.showPing, isLimpMode]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="absolute inset-0 pointer-events-none p-8 flex flex-col justify-between overflow-hidden">
      
      {/* Debug Info Overlay */}
      <div className="absolute top-4 left-4 flex flex-col gap-1 pointer-events-none">
        {(debugOptions.showFPS || isLimpMode) && (
          <div className={`flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1 rounded border border-white/5 text-[10px] font-mono ${isLimpMode ? 'text-red-500' : 'text-green-400'}`}>
            <Activity size={10} /> FPS: {fps}
          </div>
        )}
        {(debugOptions.showPing || isLimpMode) && (
          <div className={`flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1 rounded border border-white/5 text-[10px] font-mono ${isLimpMode ? 'text-red-500' : 'text-blue-400'}`}>
            <Wifi size={10} /> PING: {ping}ms
          </div>
        )}
        {debugOptions.showHitboxes && (
          <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1 rounded border border-white/5 text-[10px] font-mono text-orange-400">
            <Cpu size={10} /> DEBUG_HITBOXES: ON
          </div>
        )}
        {isLimpMode && (
          <div className="flex items-center gap-2 bg-red-600/20 backdrop-blur-md px-3 py-1 rounded border border-red-500/50 text-[10px] font-mono text-red-500 animate-pulse">
            <AlertTriangle size={10} /> PERFORMANCE: CRITICAL
          </div>
        )}
      </div>

      <div className="absolute top-[15%] left-1/2 -translate-x-1/2 pointer-events-none z-20 overflow-hidden">
        {paAnnouncement && (
          <div className="bg-blue-600/90 text-white px-8 py-3 rounded-full font-black italic uppercase tracking-wider animate-bounce shadow-2xl border-2 border-white/20 whitespace-nowrap">
            <span className="text-white/60 mr-2">[PA]:</span> {paAnnouncement}
          </div>
        )}
      </div>

      <div className="flex justify-between items-start">
        <div className="flex items-center gap-6 bg-black/80 backdrop-blur-xl p-4 rounded-2xl border border-white/10 shadow-2xl relative overflow-hidden">
          {isAlphaTester && <div className="absolute inset-0 bg-green-500/5 animate-pulse pointer-events-none" />}
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center overflow-hidden bg-white/10">
              <img src={playerTeam.logo} className="w-10 h-10 object-contain" alt="" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">{playerName}</span>
                {isAlphaTester && <span className="bg-green-500 text-black px-1 rounded text-[8px] font-black">ALPHA</span>}
              </div>
              <span className="text-2xl font-black italic tracking-tighter uppercase">{playerTeam.id.slice(0, 3)}</span>
            </div>
          </div>
          <div className="flex flex-col items-center px-4 border-x border-white/10">
            <span className="text-4xl font-black italic tracking-tighter text-white">{score.player} - {score.opponent}</span>
            <span className="text-xs font-bold text-white/50 tracking-[0.2em]">{formatTime(time)}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex flex-col text-right">
              <span className="text-[10px] font-black uppercase tracking-widest text-white/50">Away</span>
              <span className="text-2xl font-black italic tracking-tighter uppercase text-white">{opponentTeam.id.slice(0, 3)}</span>
            </div>
            <div className="w-12 h-12 rounded-lg flex items-center justify-center overflow-hidden bg-white/10">
              <img src={opponentTeam.logo} className="w-10 h-10 object-contain" alt="" />
            </div>
          </div>
        </div>

        <button onClick={(e) => { e.stopPropagation(); onExitRequest(); }} className="pointer-events-auto bg-black/80 hover:bg-red-600/90 backdrop-blur-xl p-4 rounded-2xl border border-white/10 shadow-2xl flex items-center gap-3 transition-all transform active:scale-95 group">
          <span className="text-xs font-black uppercase tracking-[0.2em] text-white group-hover:text-white">Exit</span>
          <LogOut size={18} className="text-white/60 group-hover:text-white" />
        </button>
      </div>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center gap-6">
        {isFaceoff && (
          <div className="mb-4 flex flex-col items-center animate-in fade-in zoom-in duration-300">
             <div className="bg-orange-600 px-8 py-2 rounded-xl border-2 border-white/20 shadow-[0_0_30px_rgba(234,88,12,0.6)]">
                <span className="text-white font-black italic uppercase tracking-[0.3em] text-2xl">FACEOFF ACTIVE</span>
             </div>
             <div className="mt-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-white text-black flex items-center justify-center font-black text-xl animate-pulse">R</div>
                <span className="text-white font-black uppercase tracking-widest text-[10px]">Spam R to Win Possession</span>
             </div>
          </div>
        )}
        <div className="w-6 h-6 border-2 border-white/30 rounded-full flex items-center justify-center">
            <div className="w-1 h-1 bg-white rounded-full" />
        </div>
        {shotPower > 0 && (
          <div className="relative w-48 h-3 bg-black/60 rounded-full border border-white/20 overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.5)]">
             <div className="h-full bg-gradient-to-r from-blue-400 via-orange-400 to-red-500 transition-all duration-75" style={{ width: `${shotPower}%` }} />
             <div className="absolute right-1/4 top-0 bottom-0 w-1 bg-white/30" />
          </div>
        )}
      </div>

      <div className="flex justify-between items-end">
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
             {['W', 'A', 'S', 'D'].map(k => (
               <div key={k} className="w-10 h-10 rounded-lg border border-white/20 bg-black/60 flex items-center justify-center text-xs font-bold text-white shadow-xl">{k}</div>
             ))}
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Field Movement</span>
        </div>
        <div className="flex flex-col items-center gap-2">
            <div className="flex gap-4">
               <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-xl border-2 border-white/20 bg-black/60 flex items-center justify-center text-xl font-black shadow-xl">LMB</div>
                  <span className="text-[10px] font-black mt-1 text-white/60 uppercase">Shoot</span>
               </div>
               <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-xl border-2 border-blue-500 bg-blue-500/20 flex items-center justify-center text-xl font-black shadow-[0_0_15px_rgba(59,130,246,0.5)]">R</div>
                  <span className="text-[10px] font-black mt-1 text-blue-400 uppercase">Scoop</span>
               </div>
               <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-xl border-2 border-orange-500 bg-orange-500/20 flex items-center justify-center text-xl font-black shadow-[0_0_15px_rgba(249,115,22,0.5)]">T</div>
                  <span className="text-[10px] font-black mt-1 text-orange-400 uppercase">Pass</span>
               </div>
            </div>
        </div>
        <div className="flex flex-col gap-2 text-right">
          <div className="flex gap-2 justify-end">
             <div className="px-4 py-2 rounded-lg border border-white/20 bg-black/60 text-[10px] font-bold uppercase text-white shadow-xl">Shift: Sprint</div>
             <div className="px-4 py-2 rounded-lg border border-white/20 bg-black/60 text-[10px] font-bold uppercase text-white shadow-xl">Esc: Pause</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HUD;
