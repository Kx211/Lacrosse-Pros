
import React, { useState } from 'react';
import { User, Users, ChevronRight, ChevronLeft } from 'lucide-react';

interface NameEntryProps {
  initialPlayerName: string;
  onConfirm: (playerName: string, teammateNames: string[]) => void;
  onBack: () => void;
}

const NameEntry: React.FC<NameEntryProps> = ({ initialPlayerName, onConfirm, onBack }) => {
  const [playerName, setPlayerName] = useState(initialPlayerName);
  const [teammateNames, setTeammateNames] = useState(['Schreiber', 'Fields', 'Baptiste', 'O\'Keefe']);

  return (
    <div className="relative w-full h-full bg-slate-900 flex flex-col items-center justify-center p-8">
      <button onClick={onBack} className="absolute top-10 left-10 text-white/40 hover:text-white flex items-center gap-2 uppercase font-black text-xs tracking-widest">
        <ChevronLeft size={16}/> Go Back
      </button>

      <div className="w-full max-w-xl bg-black/40 backdrop-blur-3xl p-12 rounded-3xl border border-white/10 shadow-2xl animate-in fade-in slide-in-from-bottom-8 duration-500">
        <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-8 text-center">
          Customize Your <span className="text-blue-500">Roster</span>
        </h2>

        <div className="space-y-6">
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-white/40 flex items-center gap-2">
              <User size={12} /> Your Player Name
            </label>
            <input 
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 font-bold text-xl outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <div className="flex flex-col gap-4">
            <label className="text-[10px] font-black uppercase tracking-widest text-white/40 flex items-center gap-2">
              <Users size={12} /> Teammate Names
            </label>
            <div className="grid grid-cols-2 gap-3">
              {teammateNames.map((name, i) => (
                <input 
                  key={i}
                  type="text"
                  value={name}
                  onChange={(e) => {
                    const next = [...teammateNames];
                    next[i] = e.target.value;
                    setTeammateNames(next);
                  }}
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 font-bold outline-none focus:border-blue-500 transition-colors"
                />
              ))}
            </div>
          </div>

          <button 
            onClick={() => onConfirm(playerName, teammateNames)}
            className="w-full mt-8 bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-xl flex items-center justify-center gap-2 transition-all transform hover:scale-105 active:scale-95 uppercase tracking-widest"
          >
            Enter Stadium <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default NameEntry;
