
import React from 'react';
import { X, Volume2, Monitor, MousePointer2 } from 'lucide-react';

interface SettingsProps {
  onClose: () => void;
}

const Settings: React.FC<SettingsProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[150] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-slate-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        <div className="p-6 border-b border-white/10 bg-black/40 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-500/20 rounded-xl">
              <Monitor className="text-blue-500" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-black uppercase italic tracking-tight">Settings</h2>
              <p className="text-white/40 text-xs font-bold uppercase tracking-widest">Preferences & Calibration</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/60 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <div className="p-8 space-y-8">
          <section className="space-y-4">
            <div className="flex items-center gap-2 text-white/40 text-[10px] font-black uppercase tracking-[0.2em]">
              <Volume2 size={14} /> Audio
            </div>
            <div className="space-y-4">
              <SettingRow label="Master Volume" value={80} />
              <SettingRow label="Crowd Atmosphere" value={65} />
              <SettingRow label="Announcer (PA)" value={90} />
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-2 text-white/40 text-[10px] font-black uppercase tracking-[0.2em]">
              <MousePointer2 size={14} /> Gameplay
            </div>
            <div className="space-y-4">
              <SettingRow label="Mouse Sensitivity" value={50} />
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                <span className="text-sm font-bold text-white/80">Invert Y-Axis</span>
                <button className="w-12 h-6 bg-white/10 rounded-full relative transition-colors border border-white/10">
                    <div className="absolute left-1 top-1 w-4 h-4 bg-white/40 rounded-full transition-all" />
                </button>
              </div>
            </div>
          </section>
        </div>

        <div className="p-6 border-t border-white/10 bg-black/40 text-center">
          <p className="text-[10px] font-bold text-white/20 uppercase tracking-[0.4em]">Lacrosse PRO v1.0.4-Alpha</p>
        </div>
      </div>
    </div>
  );
};

const SettingRow = ({ label, value }: { label: string, value: number }) => (
  <div className="flex flex-col gap-2">
    <div className="flex justify-between items-center text-xs font-bold text-white/70 uppercase">
      <span>{label}</span>
      <span>{value}%</span>
    </div>
    <div className="h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
      <div className="h-full bg-blue-500" style={{ width: `${value}%` }} />
    </div>
  </div>
);

export default Settings;
