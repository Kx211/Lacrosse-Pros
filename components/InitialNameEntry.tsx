
import React, { useState } from 'react';
import { User, ChevronRight } from 'lucide-react';

interface InitialNameEntryProps {
  onConfirm: (name: string) => void;
}

const InitialNameEntry: React.FC<InitialNameEntryProps> = ({ onConfirm }) => {
  const [name, setName] = useState('');

  return (
    <div className="fixed inset-0 z-[200] bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-white/10 p-10 rounded-[2.5rem] shadow-2xl animate-in fade-in zoom-in duration-500">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blue-600/10 rounded-3xl border border-blue-500/30 flex items-center justify-center mx-auto mb-4">
            <User className="text-blue-500" size={40} />
          </div>
          <h2 className="text-3xl font-black uppercase italic tracking-tighter">Identity Sync</h2>
          <p className="text-white/30 text-[10px] font-black uppercase tracking-[0.4em] mt-1">Register for Arena Clearance</p>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-1">Official Name</label>
            <input 
              autoFocus
              type="text"
              placeholder="ENTER CALLSIGN..."
              value={name}
              onChange={(e) => setName(e.target.value.toUpperCase())}
              className="w-full bg-black/40 border border-white/10 rounded-2xl px-6 py-4 font-black text-xl text-blue-400 outline-none focus:border-blue-500 transition-colors placeholder:text-white/5"
            />
          </div>

          <button 
            disabled={!name.trim()}
            onClick={() => onConfirm(name)}
            className={`w-full py-5 rounded-2xl font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-all ${name.trim() ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_10px_40px_rgba(37,99,235,0.3)]' : 'bg-white/5 text-white/10 cursor-not-allowed'}`}
          >
            Access Mainframe <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default InitialNameEntry;
