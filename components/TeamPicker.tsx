
import React, { useState } from 'react';
import { Conference, Team } from '../types';
import { TEAMS } from '../constants';
import { ChevronLeft, ChevronRight, BarChart2, Award, Zap } from 'lucide-react';

interface TeamPickerProps {
  onSelect: (team: Team) => void;
  onBack: () => void;
  isAlphaTester: boolean;
}

const TeamPicker: React.FC<TeamPickerProps> = ({ onSelect, onBack, isAlphaTester }) => {
  const [conference, setConference] = useState<Conference>('Eastern');
  const [index, setIndex] = useState(0);

  const filteredTeams = TEAMS.filter(t => t.conference === conference);
  const currentTeam = filteredTeams[index] || filteredTeams[0];

  const nextTeam = () => setIndex((prev) => (prev + 1) % filteredTeams.length);
  const prevTeam = () => setIndex((prev) => (prev - 1 + filteredTeams.length) % filteredTeams.length);

  const conferences: Conference[] = isAlphaTester ? ['Eastern', 'Western', 'Alpha'] : ['Eastern', 'Western'];

  return (
    <div className="relative w-full h-full bg-slate-900 flex flex-col items-center justify-center overflow-hidden">
      {/* Dynamic Background Tint */}
      <div 
        className="absolute inset-0 transition-colors duration-1000 opacity-20"
        style={{ backgroundColor: currentTeam.color }}
      />

      <div className="relative z-10 w-full max-w-6xl px-8">
        <div className="flex justify-between items-center mb-12">
          <button onClick={onBack} className="text-white/60 hover:text-white flex items-center gap-2 transition-colors font-bold uppercase tracking-widest text-xs">
            <ChevronLeft size={16} /> Back to Menu
          </button>
          
          <div className="flex gap-4 p-1 bg-white/5 rounded-full border border-white/10">
            {conferences.map(conf => (
              <button
                key={conf}
                onClick={() => { setConference(conf); setIndex(0); }}
                className={`px-8 py-2 rounded-full font-bold text-sm transition-all flex items-center gap-2 ${conference === conf ? 'bg-white text-black shadow-lg' : 'text-white/60 hover:text-white'}`}
              >
                {conf === 'Alpha' && <Zap size={14} className={conference === conf ? 'text-purple-600' : 'text-purple-400'} />}
                {conf.toUpperCase()}
              </button>
            ))}
          </div>
          <div className="w-24" /> {/* Spacer */}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          {/* Team Logo & Model Area */}
          <div className="flex flex-col items-center justify-center">
            <div className="relative group cursor-pointer w-full aspect-square flex items-center justify-center">
              <div 
                className="absolute inset-0 rounded-full blur-[100px] opacity-30 animate-pulse"
                style={{ backgroundColor: currentTeam.color }}
              />
              <img 
                src={currentTeam.logo} 
                alt={currentTeam.name}
                className="relative z-10 w-3/4 object-contain transition-transform duration-500 group-hover:scale-110 drop-shadow-2xl rounded-2xl grayscale group-hover:grayscale-0"
              />
              
              <button onClick={prevTeam} className="absolute left-0 top-1/2 -translate-y-1/2 p-4 text-white/40 hover:text-white transition-colors">
                <ChevronLeft size={48} />
              </button>
              <button onClick={nextTeam} className="absolute right-0 top-1/2 -translate-y-1/2 p-4 text-white/40 hover:text-white transition-colors">
                <ChevronRight size={48} />
              </button>
            </div>
          </div>

          {/* Team Stats & Confirm */}
          <div className="flex flex-col text-left">
            <h2 className="text-6xl font-black italic uppercase tracking-tighter mb-2 leading-none">
              {currentTeam.name.split(' ').slice(0, -1).join(' ')} <br/>
              <span className="text-blue-500">{currentTeam.name.split(' ').slice(-1)}</span>
            </h2>
            <div className="flex items-center gap-4 text-white/50 font-bold tracking-widest uppercase text-sm mb-4">
              <span>{currentTeam.conference} Conference</span>
              <div className="w-1 h-1 rounded-full bg-white/20" />
              <div className="flex items-center gap-1 text-blue-400">
                <Award size={14} />
                <span>{currentTeam.conference === 'Alpha' ? 'SYSTEM RANK: S+' : `2025 Power Rank: #${currentTeam.ranking}`}</span>
              </div>
            </div>

            <p className="text-white/70 text-sm font-medium mb-8 leading-relaxed max-w-md border-l-2 border-blue-500 pl-4 bg-white/5 py-3 rounded-r-lg">
              {currentTeam.description}
            </p>

            <div className="space-y-6 mb-12">
              <StatBar label="Offense" value={currentTeam.ratings.offense} color={currentTeam.color} />
              <StatBar label="Defense" value={currentTeam.ratings.defense} color={currentTeam.color} />
              <StatBar label="Goalie" value={currentTeam.ratings.goalie} color={currentTeam.color} />
            </div>

            <button 
              onClick={() => onSelect(currentTeam)}
              className="w-full bg-white text-black font-black py-5 px-8 rounded-xl text-2xl tracking-tighter hover:bg-blue-500 hover:text-white transition-all transform hover:-translate-y-1 shadow-2xl uppercase"
            >
              {currentTeam.conference === 'Alpha' ? 'DEPLOY ALPHA UNIT' : 'CONFIRM TEAM'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatBar = ({ label, value, color }: { label: string, value: number, color: string }) => (
  <div className="w-full">
    <div className="flex justify-between items-center mb-2 font-bold uppercase text-xs tracking-widest text-white/70">
      <span>{label}</span>
      <span>{value}</span>
    </div>
    <div className="h-2 bg-white/5 rounded-full overflow-hidden border border-white/10">
      <div 
        className="h-full transition-all duration-1000 ease-out"
        style={{ width: `${value}%`, backgroundColor: color }}
      />
    </div>
  </div>
);

export default TeamPicker;
