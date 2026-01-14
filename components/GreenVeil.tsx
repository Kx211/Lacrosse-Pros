
import React, { useState, useEffect } from 'react';
import { ShieldAlert, RefreshCw } from 'lucide-react';

interface GreenVeilProps {
  onReset: () => void;
}

const GreenVeil: React.FC<GreenVeilProps> = ({ onReset }) => {
  const [timeLeft, setTimeLeft] = useState(20);
  const [code, setCode] = useState('');

  useEffect(() => {
    if (timeLeft > 0) {
      const t = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [timeLeft]);

  const handleVerify = () => {
    const valid = ["0182", "0116", "1199", "1007", "0138"];
    if (valid.includes(code)) {
      onReset();
    } else {
      setCode('');
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-[#00ff41] flex flex-col items-center justify-center text-black font-mono overflow-hidden">
      {/* Visual CRT noise effect could be added here */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_black_150%)] opacity-30 pointer-events-none" />
      
      <div className="relative z-10 flex flex-col items-center max-w-xl text-center px-8 animate-pulse">
        <ShieldAlert size={120} strokeWidth={3} className="mb-8" />
        <h1 className="text-6xl font-black italic uppercase tracking-tighter mb-4">THE GREEN VEIL</h1>
        <p className="text-2xl font-bold uppercase tracking-widest border-2 border-black p-4 bg-black text-[#00ff41] mb-12">
          RIGHT SIDE IS FOR DEVS NOT FOR TESTERS
        </p>

        {timeLeft > 0 ? (
          <div className="flex flex-col items-center gap-4">
            <RefreshCw className="animate-spin" size={32} />
            <p className="text-xl font-black">PROTOCOLS LOCKING IN: {timeLeft}s</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-6 w-full animate-in fade-in duration-500">
            <p className="font-black uppercase tracking-[0.4em] text-sm">Input Recovery Sequence</p>
            <input 
              autoFocus
              maxLength={4}
              type="password"
              value={code}
              onChange={e => setCode(e.target.value)}
              className="w-full bg-black text-[#00ff41] border-4 border-black text-center py-6 text-5xl font-black outline-none tracking-[0.5em]"
            />
            <button onClick={handleVerify} className="w-full bg-black text-[#00ff41] font-black py-4 uppercase tracking-widest hover:invert transition-all">Verify Credentials</button>
          </div>
        )}
      </div>

      <div className="absolute bottom-8 text-[10px] font-black uppercase tracking-widest opacity-40">
        System Breach Countermeasure // Level 100 Lock-Down
      </div>
    </div>
  );
};

export default GreenVeil;
