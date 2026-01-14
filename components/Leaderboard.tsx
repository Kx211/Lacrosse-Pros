
import React from 'react';
import { X, Trophy, Medal, Crown, Timer, Target, Settings2 } from 'lucide-react';
import { LeaderboardEntry } from '../types';

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  onClose: () => void;
  isDev: boolean;
  onOpenDev: () => void;
}

const Leaderboard: React.FC<LeaderboardProps> = ({ entries, onClose, isDev, onOpenDev }) => {
  // Pad with empty slots to ensure 10 rows
  const sortedEntries = [...entries].sort((a, b) => b.shotsMade - a.shotsMade);
  const displayEntries = [...sortedEntries];
  while (displayEntries.length < 10) {
    displayEntries.push({ id: `empty-${displayEntries.length}`, name: 'Empty Slot', shotsMade: 0, timePlayed: 0, profilePic: '', lastPlayed: 0 });
  }
  const finalDisplay = displayEntries.slice(0, 10);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4 overflow-hidden">
      <div className="w-full max-w-4xl bg-slate-900 border border-white/10 rounded-[2.5rem] shadow-2xl flex flex-col max-h-[90vh]">
        <div className="p-8 border-b border-white/10 flex items-center justify-between bg-black/40">
          <div className="flex items-center gap-6">
            <div className="p-4 bg-yellow-500/10 rounded-2xl border border-yellow-500/20">
              <Trophy className="text-yellow-500" size={32} />
            </div>
            <div>
              <h2 className="text-3xl font-black uppercase italic tracking-tighter leading-none">Global Rankings</h2>
              <p className="text-white/30 text-[10px] font-black uppercase tracking-[0.4em] mt-1">Prime Season 1: Alpha</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {isDev && (
              <button 
                onClick={onOpenDev}
                className="p-3 bg-blue-500/20 hover:bg-blue-500/40 rounded-full transition-colors text-blue-400 group flex items-center gap-2 px-6"
              >
                <Settings2 size={20} />
                <span className="text-xs font-black uppercase tracking-widest">Dev Tab</span>
              </button>
            )}
            <button onClick={onClose} className="p-3 hover:bg-white/10 rounded-full transition-colors text-white/40 hover:text-white">
              <X size={28} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-3 custom-scrollbar">
          {finalDisplay.map((entry, i) => {
            const isEmpty = entry.name === 'Empty Slot';
            return (
              <div 
                key={entry.id}
                className={`flex items-center gap-6 p-4 rounded-2xl border transition-all ${isEmpty ? 'opacity-20 border-white/5' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
              >
                <div className="w-12 flex justify-center items-center">
                  {i === 0 ? <Crown className="text-yellow-400" size={24} /> :
                   i === 1 ? <Medal className="text-slate-300" size={24} /> :
                   i === 2 ? <Medal className="text-amber-600" size={24} /> :
                   <span className="text-xl font-black text-white/20 italic">#{(i + 1).toString().padStart(2, '0')}</span>}
                </div>

                <div className="w-14 h-14 rounded-full bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center">
                   {entry.profilePic ? (
                     <img src={entry.profilePic} alt="" className="w-full h-full object-cover" />
                   ) : (
                     <div className="w-full h-full bg-gradient-to-br from-white/5 to-white/10" />
                   )}
                </div>

                <div className="flex-1">
                  <h3 className={`text-xl font-black italic uppercase tracking-tight ${isEmpty ? 'text-white/20' : 'text-white'}`}>{entry.name}</h3>
                  <p className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em]">{isEmpty ? 'Waiting for challenger...' : 'Professional Rank'}</p>
                </div>

                <div className="flex items-center gap-8">
                  <div className="flex flex-col items-center">
                    <div className="flex items-center gap-2 text-blue-400">
                      <Target size={14} />
                      <span className="text-xl font-black italic">{entry.shotsMade}</span>
                    </div>
                    <span className="text-[8px] font-bold uppercase tracking-widest text-white/20">Shots</span>
                  </div>
                  <div className="flex flex-col items-center min-w-[80px]">
                    <div className="flex items-center gap-2 text-orange-400">
                      <Timer size={14} />
                      <span className="text-xl font-black italic">{formatTime(entry.timePlayed)}</span>
                    </div>
                    <span className="text-[8px] font-bold uppercase tracking-widest text-white/20">Session</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
