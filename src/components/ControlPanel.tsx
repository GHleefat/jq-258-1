import { useState } from "react";
import {
  Volume2,
  VolumeX,
  Music,
  PanelLeftClose,
  PanelLeftOpen,
  Square,
} from "lucide-react";
import { useSoundStore } from "@/store/useSoundStore";
import { soundSources } from "@/data/soundSources";
import { SoundCard } from "./SoundCard";
import { VolumeSlider } from "./VolumeSlider";
import { cn } from "@/lib/utils";

export function ControlPanel() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const masterVolume = useSoundStore((s) => s.masterVolume);
  const setMasterVolume = useSoundStore((s) => s.setMasterVolume);
  const soundStates = useSoundStore((s) => s.soundStates);
  const stopAllSounds = useSoundStore((s) => s.stopAllSounds);

  const activeCount = Object.values(soundStates).filter(
    (s) => s.isPlaying,
  ).length;

  return (
    <div
      className={cn(
        "fixed right-4 md:right-6 top-1/2 -translate-y-1/2 z-40 transition-all duration-500",
        isCollapsed ? "translate-x-[calc(100%-56px)]" : "translate-x-0",
      )}
    >
      <div className="relative flex items-start">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -left-10 top-4 w-10 h-10 glass-panel flex items-center justify-center text-white/60 hover:text-white transition-colors rounded-r-none border-r-0"
        >
          {isCollapsed ? (
            <PanelLeftOpen size={18} />
          ) : (
            <PanelLeftClose size={18} />
          )}
        </button>

        <div className="glass-panel w-72 max-h-[80vh] flex flex-col overflow-hidden">
          <div className="p-4 border-b border-white/5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Music size={18} className="text-amber-glow" />
                <span className="font-display text-lg text-white">
                  混音控制
                </span>
              </div>
              {activeCount > 0 && (
                <button
                  onClick={stopAllSounds}
                  className="flex items-center gap-1.5 text-xs text-white/50 hover:text-rose-glow transition-colors px-2 py-1 rounded-md hover:bg-rose-glow/10"
                >
                  <Square size={12} fill="currentColor" />
                  全部停止
                </button>
              )}
            </div>

            <div className="glass-panel !bg-night-900/50 p-3 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-white/60">主音量</span>
                <span className="text-xs text-white/40">
                  {Math.round(masterVolume * 100)}%
                </span>
              </div>
              <VolumeSlider value={masterVolume} onChange={setMasterVolume} />
            </div>

            <div className="flex items-center gap-2 mt-3">
              <div
                className={cn(
                  "w-2 h-2 rounded-full",
                  activeCount > 0
                    ? "bg-emerald-glow animate-pulse"
                    : "bg-white/20",
                )}
              />
              <span className="text-xs text-white/50">
                {activeCount > 0
                  ? `${activeCount} 个声源正在播放`
                  : "点击地图标记或下方卡片播放声音"}
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2">
            {soundSources.map((source) => (
              <SoundCard key={source.id} source={source} />
            ))}
          </div>

          <div className="p-3 border-t border-white/5 text-center">
            <p className="text-[10px] text-white/30">
              Web Audio API · 实时合成环境音
            </p>
          </div>
        </div>
      </div>

      {masterVolume === 0 && (
        <div className="absolute left-1/2 -translate-x-1/2 -top-12 glass-panel px-3 py-1.5 flex items-center gap-2 text-xs text-rose-glow">
          <VolumeX size={14} />
          主音量已静音
        </div>
      )}
    </div>
  );
}
