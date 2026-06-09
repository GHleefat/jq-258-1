import {
  Bell,
  Bird,
  Store,
  Car,
  CloudRain,
  Coffee,
  Waves,
  Train,
} from "lucide-react";
import type { SoundSource } from "@/types";
import { useSoundStore } from "@/store/useSoundStore";
import { VolumeSlider } from "./VolumeSlider";
import { cn } from "@/lib/utils";

const iconMap: Record<string, typeof Bell> = {
  bell: Bell,
  bird: Bird,
  store: Store,
  car: Car,
  "cloud-rain": CloudRain,
  coffee: Coffee,
  waves: Waves,
  train: Train,
};

interface SoundCardProps {
  source: SoundSource;
}

export function SoundCard({ source }: SoundCardProps) {
  const soundState = useSoundStore((s) => s.soundStates[source.id]);
  const toggleSound = useSoundStore((s) => s.toggleSound);
  const setSoundVolume = useSoundStore((s) => s.setSoundVolume);
  const hoveredSoundId = useSoundStore((s) => s.hoveredSoundId);
  const setHoveredSoundId = useSoundStore((s) => s.setHoveredSoundId);

  const Icon = iconMap[source.icon] || Bell;
  const isPlaying = soundState?.isPlaying;
  const isHovered = hoveredSoundId === source.id;

  return (
    <div
      className={cn(
        "glass-panel p-3 transition-all duration-300 cursor-pointer",
        isPlaying ? "border-white/20" : "hover:border-white/15",
        isHovered ? "scale-[1.02]" : "",
      )}
      onClick={() => toggleSound(source.id)}
      onMouseEnter={() => setHoveredSoundId(source.id)}
      onMouseLeave={() => setHoveredSoundId(null)}
      style={
        isPlaying
          ? {
              boxShadow: `0 0 20px ${source.color}22, inset 0 0 20px ${source.color}08`,
            }
          : undefined
      }
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-all",
            isPlaying ? "animate-pulse-slow" : "",
          )}
          style={{
            background: `radial-gradient(circle at 30% 30%, ${source.color}66, ${source.color}22)`,
            boxShadow: isPlaying ? `0 0 15px ${source.color}66` : "none",
          }}
        >
          <Icon size={18} style={{ color: source.color }} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-white truncate">
              {source.name}
            </span>
            <div
              className={cn(
                "w-2 h-2 rounded-full shrink-0 transition-all",
                isPlaying ? "animate-pulse" : "",
              )}
              style={{
                backgroundColor: isPlaying
                  ? source.color
                  : "rgba(255,255,255,0.2)",
                boxShadow: isPlaying ? `0 0 8px ${source.color}` : "none",
              }}
            />
          </div>

          <p className="text-[11px] text-white/40 mt-0.5 line-clamp-1">
            {source.description}
          </p>

          <div className="mt-2">
            <VolumeSlider
              value={soundState?.volume || 0.7}
              onChange={(v) => setSoundVolume(source.id, v)}
              color={source.color}
              showIcon={false}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
