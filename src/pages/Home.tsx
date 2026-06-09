import { useEffect, useState } from "react";
import { Volume2, Sparkles } from "lucide-react";
import { CityMap } from "@/components/CityMap";
import { ControlPanel } from "@/components/ControlPanel";
import { useAudioEngine } from "@/hooks/useAudioEngine";

export default function Home() {
  const { initAudioContext } = useAudioEngine();
  const [showIntro, setShowIntro] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  const handleStart = () => {
    initAudioContext();
    setIsInitialized(true);
    setTimeout(() => setShowIntro(false), 400);
  };

  useEffect(() => {
    const handleInteraction = () => {
      if (!isInitialized) {
        initAudioContext();
        setIsInitialized(true);
      }
    };

    window.addEventListener("click", handleInteraction, { once: true });
    return () => window.removeEventListener("click", handleInteraction);
  }, [initAudioContext, isInitialized]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div className="noise-bg" />

      <div className="absolute top-6 left-6 md:top-8 md:left-8 z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-glow to-rose-glow flex items-center justify-center shadow-lg shadow-amber-glow/20">
            <Volume2 size={20} className="text-night-950" />
          </div>
          <div>
            <h1 className="font-display text-2xl md:text-3xl text-white tracking-wide leading-none">
              城市声音景观
            </h1>
            <p className="text-xs text-white/40 mt-1 tracking-widest uppercase">
              Urban Soundscape
            </p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-6 md:bottom-8 md:left-8 z-20 max-w-xs">
        <div className="glass-panel px-4 py-3">
          <div className="flex items-start gap-2">
            <Sparkles size={14} className="text-amber-glow shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-white/70 leading-relaxed">
                点击彩色标记开启声音，
                <span className="text-sky-glow"> 拖动蓝色图标</span>
                改变聆听位置，感受空间混音效果。
              </p>
            </div>
          </div>
        </div>
      </div>

      <CityMap />

      <ControlPanel />

      {showIntro && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-500 ${
            showIntro ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(15, 23, 42, 0.85) 0%, rgba(6, 9, 19, 0.98) 100%)",
          }}
        >
          <div className="text-center px-6">
            <div className="relative w-24 h-24 mx-auto mb-8">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-amber-glow/30 to-sky-glow/30 animate-ping-slow" />
              <div className="absolute inset-2 rounded-full bg-gradient-to-br from-amber-glow to-rose-glow flex items-center justify-center shadow-2xl shadow-amber-glow/30 animate-float">
                <Volume2 size={36} className="text-night-950" />
              </div>
            </div>

            <h2 className="font-display text-4xl md:text-5xl text-white mb-3 tracking-wide">
              城市声音景观
            </h2>
            <p className="text-white/50 text-sm mb-1 tracking-widest uppercase">
              Urban Soundscape Map
            </p>
            <p className="text-white/60 max-w-md mx-auto mt-6 mb-10 leading-relaxed">
              在这个城市地图上，每一个标记都是一种独特的声音。
              开启它们，创造属于你自己的城市混音。
            </p>

            <button
              onClick={handleStart}
              className="group relative px-10 py-4 rounded-2xl font-medium text-night-950 text-sm tracking-wider uppercase transition-all duration-300 hover:scale-105 active:scale-95"
              style={{
                background:
                  "linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #fb7185 100%)",
                boxShadow:
                  "0 10px 40px rgba(251, 191, 36, 0.3), 0 0 60px rgba(251, 191, 36, 0.1)",
              }}
            >
              <span className="relative z-10 flex items-center gap-2">
                <Volume2 size={18} />
                开始聆听
              </span>
            </button>

            <p className="text-white/30 text-xs mt-6">请确保已开启设备声音</p>
          </div>
        </div>
      )}
    </div>
  );
}
