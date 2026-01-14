
import React, { useState, useRef, useEffect } from 'react';
import { ShieldAlert, ChevronDown, CheckCircle2, Lock } from 'lucide-react';

interface TermsOfUseProps {
  onAccept: () => void;
}

const TermsOfUse: React.FC<TermsOfUseProps> = ({ onAccept }) => {
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;

    // Momentum-style scroll dampening
    let targetScrollTop = 0;
    let currentScrollTop = 0;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetScrollTop += e.deltaY * 0.4;
      targetScrollTop = Math.max(0, Math.min(targetScrollTop, element.scrollHeight - element.clientHeight));
    };

    const animate = () => {
      currentScrollTop += (targetScrollTop - currentScrollTop) * 0.1;
      if (element) {
        element.scrollTop = currentScrollTop;
        const progress = (element.scrollTop / (element.scrollHeight - element.clientHeight)) * 100;
        setScrollProgress(progress);
        if (element.scrollTop + element.clientHeight >= element.scrollHeight - 20) {
          setHasScrolledToBottom(true);
        }
      }
      requestAnimationFrame(animate);
    };

    const animationId = requestAnimationFrame(animate);
    element.addEventListener('wheel', handleWheel, { passive: false });
    
    return () => {
      element.removeEventListener('wheel', handleWheel);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[200] bg-slate-950 flex flex-col items-center justify-center p-4 md:p-8 overflow-hidden font-sans">
      <div className="absolute top-0 left-0 w-full h-1 bg-blue-600 transition-all duration-300 shadow-[0_0_20px_rgba(37,99,235,0.8)]" style={{ width: `${scrollProgress}%` }} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/10 via-transparent to-transparent pointer-events-none" />

      <div className="w-full max-w-2xl bg-slate-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh] animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="p-8 border-b border-white/10 bg-black/40 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <div className="p-4 bg-blue-500/10 rounded-2xl border border-blue-500/20">
              <ShieldAlert className="text-blue-500" size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black uppercase italic tracking-tighter leading-none">Terms of Service</h2>
              <p className="text-white/30 text-[10px] font-black uppercase tracking-[0.3em] mt-1">Official User Agreement v2.0</p>
            </div>
          </div>
          {!hasScrolledToBottom && (
            <div className="p-2 bg-red-500/10 rounded-lg">
              <Lock className="text-red-500/50" size={16} />
            </div>
          )}
        </div>

        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-hidden p-10 text-white/60 space-y-8 text-sm leading-relaxed select-none scroll-smooth"
        >
          <div className="bg-blue-600/10 p-5 rounded-2xl border border-blue-600/30 text-blue-400 font-black italic uppercase tracking-widest text-xs text-center">
            Effective Date: Jan 1, 2026 — Scroll to Unlock
          </div>

          <p className="font-bold text-white/80">By accessing or using Primeaxisgames.org, you agree to the following Terms of Use. If you do not agree, please do not use this website.</p>

          <section className="space-y-4">
            <h3 className="text-white font-black uppercase tracking-[0.2em] text-xs italic flex items-center gap-2">
              <span className="w-6 h-px bg-blue-500" /> 1. Use of the Website
            </h3>
            <p>Primeaxisgames.org provides access to original games, demos, previews, and related content for entertainment and informational purposes.</p>
            <div className="pl-4 border-l-2 border-white/5 space-y-3 font-medium">
              <p>You agree to: Use the site lawfully, not exploit, hack, or disrupt the website or games, and not attempt to reverse-engineer or redistribute game builds without permission.</p>
            </div>
            <p>We reserve the right to suspend or terminate access if these terms are violated.</p>
          </section>

          <section className="space-y-4">
            <h3 className="text-white font-black uppercase tracking-[0.2em] text-xs italic flex items-center gap-2">
              <span className="w-6 h-px bg-blue-500" /> 2. Intellectual Property
            </h3>
            <p>All original content on Primeaxisgames.org, including but not limited to: Game code, Game mechanics, UI designs, Original artwork, Audio, Website text and layout is the property of Primeaxisgames.org unless otherwise stated.</p>
            <p className="bg-white/5 p-4 rounded-xl border border-white/5 italic text-white/40">You may not copy, sell, redistribute, or modify this content without written permission.</p>
          </section>

          <section className="space-y-4">
            <h3 className="text-white font-black uppercase tracking-[0.2em] text-xs italic flex items-center gap-2">
              <span className="w-6 h-px bg-blue-500" /> 3. Third-Party References
            </h3>
            <p>Some games or content may reference real-world teams, leagues, or organizations. Primeaxisgames.org is not affiliated with, endorsed by, or sponsored by any professional league or organization.</p>
            <p>All team names, logos, and trademarks belong to their respective owners. Such references are used for informational, artistic, or demonstrative purposes only.</p>
          </section>

          <section className="space-y-4">
            <h3 className="text-white font-black uppercase tracking-[0.2em] text-xs italic flex items-center gap-2">
              <span className="w-6 h-px bg-blue-500" /> 4. User Content
            </h3>
            <p>If users are allowed to submit content (feedback, comments, uploads): You retain ownership of your content. You grant Primeaxisgames.org permission to display and use it on the site.</p>
          </section>

          <section className="space-y-4">
             <h3 className="text-white font-black uppercase tracking-[0.2em] text-xs italic flex items-center gap-2">
                <span className="w-6 h-px bg-blue-500" /> 5. Limitation of Liability
             </h3>
             <p>Primeaxisgames.org is not responsible for data loss, device issues, gameplay interruptions, or any indirect or incidental damages.</p>
          </section>

          <div className="pt-10 border-t border-white/10 space-y-8">
            <div className="text-center space-y-2">
              <h3 className="text-white font-black uppercase tracking-[0.5em] text-[10px] italic">© Copyright Notice</h3>
              <p className="text-[11px]">© Primeaxisgames.org. All rights reserved. All original games, designs, mechanics, and site content are protected under applicable copyright laws.</p>
            </div>

            <div className="text-center space-y-2 bg-white/5 p-6 rounded-2xl border border-white/5">
              <h3 className="text-white font-black uppercase tracking-[0.5em] text-[10px] italic">📬 Official Contact</h3>
              <p className="text-blue-400 font-bold select-text text-lg">Primeaxisgames@outlook.com</p>
            </div>
          </div>
        </div>

        <div className="p-8 border-t border-white/10 bg-black/60 flex items-center justify-between">
          {!hasScrolledToBottom ? (
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-white/30 animate-bounce text-[10px] font-black uppercase tracking-[0.2em]">
                <ChevronDown size={14} />
                Scroll To Read
              </div>
              <div className="w-32 h-1 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${scrollProgress}%` }} />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-green-500 text-[10px] font-black uppercase tracking-[0.2em]">
              <CheckCircle2 size={16} />
              Protocol Accepted
            </div>
          )}

          <button 
            disabled={!hasScrolledToBottom}
            onClick={onAccept}
            className={`px-12 py-4 rounded-2xl font-black uppercase tracking-[0.3em] transition-all duration-500 ${hasScrolledToBottom ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_30px_rgba(37,99,235,0.4)] translate-y-0 opacity-100 scale-100' : 'bg-white/5 text-white/10 cursor-not-allowed translate-y-2 opacity-50 scale-95'}`}
          >
            Enter Arena
          </button>
        </div>
      </div>
    </div>
  );
};

export default TermsOfUse;
