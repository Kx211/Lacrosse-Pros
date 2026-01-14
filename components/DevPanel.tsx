
import React, { useState, useEffect, useRef } from 'react';
import { X, Terminal, Save, Trash2, UserCog, UserPlus, Bug, MessageSquare, Send, Radio } from 'lucide-react';
import { LeaderboardEntry, DebugOptions, DevChatMessage } from '../types';

interface DevPanelProps {
  entries: LeaderboardEntry[];
  devName: string;
  chatMessages: DevChatMessage[];
  debugOptions: DebugOptions;
  onUpdateLeaderboard: (entries: LeaderboardEntry[]) => void;
  onUpdateChat: (msgs: DevChatMessage[]) => void;
  onUpdateDebug: (opts: DebugOptions) => void;
  onClose: () => void;
}

const AVATARS = ["adventurer", "avataaars", "bottts", "lorelei", "micah"];

const DevPanel: React.FC<DevPanelProps> = ({ entries, devName, chatMessages, debugOptions, onUpdateLeaderboard, onUpdateChat, onUpdateDebug, onClose }) => {
  const [activeTab, setActiveTab] = useState<'RANKINGS' | 'DEBUG' | 'CHAT'>('RANKINGS');
  const [editId, setEditId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<LeaderboardEntry>>({});
  const [msgInput, setMsgInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, activeTab]);

  const handleEdit = (entry: LeaderboardEntry) => {
    setEditId(entry.id);
    setFormData(entry);
  };

  const handleSaveLeaderboard = () => {
    if (!editId) return;
    const updated = entries.map(e => e.id === editId ? { ...e, ...formData } as LeaderboardEntry : e);
    onUpdateLeaderboard(updated);
    setEditId(null);
  };

  const handleSendChat = () => {
    if (!msgInput.trim()) return;
    const newMsg: DevChatMessage = {
      sender: devName,
      text: msgInput,
      timestamp: Date.now()
    };
    onUpdateChat([...chatMessages, newMsg]);
    setMsgInput('');
  };

  return (
    <div className="fixed inset-0 z-[250] bg-black flex items-center justify-center p-4">
      <div className="w-full max-w-6xl h-[85vh] bg-slate-900 border border-blue-500/20 rounded-[3rem] overflow-hidden flex flex-col shadow-[0_0_100px_rgba(59,130,246,0.1)]">
        
        {/* Header */}
        <div className="p-8 border-b border-white/5 bg-black/40 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-4">
              <div className="p-4 bg-blue-500/10 rounded-2xl border border-blue-500/20">
                <Terminal className="text-blue-500" size={24} />
              </div>
              <div>
                <h2 className="text-xl font-black uppercase italic tracking-tighter leading-none">Command Center</h2>
                <p className="text-blue-500/50 text-[10px] font-black uppercase tracking-[0.4em] mt-1">Dev: {devName}</p>
              </div>
            </div>
            
            <nav className="flex gap-2 p-1 bg-white/5 rounded-2xl border border-white/10">
              <TabButton active={activeTab === 'RANKINGS'} onClick={() => setActiveTab('RANKINGS')} icon={<Radio size={14}/>} label="Rankings" />
              <TabButton active={activeTab === 'DEBUG'} onClick={() => setActiveTab('DEBUG')} icon={<Bug size={14}/>} label="Debug" />
              <TabButton active={activeTab === 'CHAT'} onClick={() => setActiveTab('CHAT')} icon={<MessageSquare size={14}/>} label="Dev Chat" />
            </nav>
          </div>
          <button onClick={onClose} className="p-3 bg-white/5 hover:bg-red-500/20 rounded-full transition-colors text-white/40 hover:text-red-500">
            <X size={28} />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {activeTab === 'RANKINGS' && (
            <div className="flex-1 flex overflow-hidden animate-in fade-in duration-300">
              <div className="flex-1 overflow-y-auto p-8 space-y-4 custom-scrollbar">
                {entries.map(entry => (
                  <div key={entry.id} className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/5 hover:border-blue-500/30 transition-all">
                    <img src={entry.profilePic} className="w-12 h-12 bg-black rounded-lg" alt="" />
                    <div className="flex-1">
                      <p className="font-black uppercase italic text-sm">{entry.name}</p>
                      <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest">{entry.shotsMade} Shots | {entry.timePlayed}s Played</p>
                    </div>
                    <button onClick={() => handleEdit(entry)} className="p-2 bg-white/5 hover:bg-blue-500/20 text-white/40 hover:text-blue-400 rounded-lg"><UserCog size={18} /></button>
                    <button onClick={() => onUpdateLeaderboard(entries.filter(e => e.id !== entry.id))} className="p-2 bg-white/5 hover:bg-red-500/20 text-white/40 hover:text-red-500 rounded-lg"><Trash2 size={18} /></button>
                  </div>
                ))}
              </div>
              <div className="w-80 bg-black/40 border-l border-white/5 p-8">
                {editId ? (
                   <div className="space-y-6">
                      <h4 className="text-lg font-black uppercase italic text-blue-400">Edit Roster</h4>
                      <div className="space-y-4">
                        <label className="text-[10px] font-black uppercase text-white/40">Shots Made</label>
                        <input type="number" value={formData.shotsMade} onChange={e => setFormData(p => ({...p, shotsMade: parseInt(e.target.value)}))} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 outline-none"/>
                        <label className="text-[10px] font-black uppercase text-white/40">Time (s)</label>
                        <input type="number" value={formData.timePlayed} onChange={e => setFormData(p => ({...p, timePlayed: parseInt(e.target.value)}))} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 outline-none"/>
                      </div>
                      <button onClick={handleSaveLeaderboard} className="w-full bg-blue-600 py-4 rounded-xl font-black uppercase tracking-widest flex items-center justify-center gap-2">
                        <Save size={18}/> Commit
                      </button>
                   </div>
                ) : <p className="text-center text-white/10 mt-20 text-[10px] font-black uppercase tracking-[0.4em]">Select Player</p>}
              </div>
            </div>
          )}

          {activeTab === 'DEBUG' && (
            <div className="flex-1 p-12 grid grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <DebugToggle label="Show FPS Counter" desc="Real-time frame monitoring" active={debugOptions.showFPS} onToggle={() => onUpdateDebug({...debugOptions, showFPS: !debugOptions.showFPS})} />
              <DebugToggle label="Simulate Ping" desc="Network latency display" active={debugOptions.showPing} onToggle={() => onUpdateDebug({...debugOptions, showPing: !debugOptions.showPing})} />
              <DebugToggle label="Show Hitboxes" desc="Visual collision boundaries" active={debugOptions.showHitboxes} onToggle={() => onUpdateDebug({...debugOptions, showHitboxes: !debugOptions.showHitboxes})} />
              <div className="p-8 rounded-3xl bg-blue-500/5 border border-blue-500/10 flex flex-col justify-center">
                 <h4 className="text-blue-400 font-black uppercase italic tracking-widest text-sm mb-1">System Health</h4>
                 <p className="text-white/20 text-[10px] font-bold uppercase">All protocols nominal. V1.0.4-Alpha active.</p>
              </div>
            </div>
          )}

          {activeTab === 'CHAT' && (
            <div className="flex-1 flex flex-col animate-in fade-in duration-300 bg-black/40">
              <div className="flex-1 overflow-y-auto p-8 space-y-4 custom-scrollbar">
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex flex-col ${msg.sender === devName ? 'items-end' : 'items-start'}`}>
                    <div className={`max-w-md p-4 rounded-2xl border ${msg.sender === devName ? 'bg-blue-600/10 border-blue-500/20 text-blue-100' : 'bg-white/5 border-white/10 text-white'}`}>
                      <p className="text-[8px] font-black uppercase tracking-widest mb-1 text-white/30">{msg.sender} • {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                      <p className="font-mono text-sm leading-relaxed">{msg.text}</p>
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
              <div className="p-6 border-t border-white/5 bg-black/60 flex gap-4">
                <input 
                  type="text" 
                  placeholder="ENCRYPTED TRANSMISSION..." 
                  value={msgInput} 
                  onKeyDown={e => e.key === 'Enter' && handleSendChat()}
                  onChange={e => setMsgInput(e.target.value)} 
                  className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 font-mono text-sm outline-none focus:border-blue-500"
                />
                <button onClick={handleSendChat} className="p-4 bg-blue-600 hover:bg-blue-500 rounded-2xl transition-all"><Send size={20}/></button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const TabButton = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
  <button onClick={onClick} className={`px-6 py-2 rounded-xl flex items-center gap-2 transition-all font-black uppercase text-[10px] tracking-widest ${active ? 'bg-blue-600 text-white shadow-lg' : 'text-white/40 hover:text-white'}`}>
    {icon} {label}
  </button>
);

const DebugToggle = ({ label, desc, active, onToggle }: { label: string, desc: string, active: boolean, onToggle: () => void }) => (
  <div onClick={onToggle} className="p-8 rounded-[2rem] bg-white/5 border border-white/10 hover:border-blue-500/30 transition-all cursor-pointer group">
    <div className="flex items-center justify-between">
       <div>
         <h4 className="text-lg font-black italic uppercase text-white group-hover:text-blue-400 transition-colors">{label}</h4>
         <p className="text-[10px] font-bold uppercase text-white/30">{desc}</p>
       </div>
       <div className={`w-14 h-8 rounded-full border-2 transition-all p-1 flex items-center ${active ? 'bg-blue-600 border-blue-400 justify-end' : 'bg-black/40 border-white/10 justify-start'}`}>
          <div className="w-5 h-5 bg-white rounded-full shadow-lg"/>
       </div>
    </div>
  </div>
);

export default DevPanel;
