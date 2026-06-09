import { useState } from "react";
import {
  Bell,
  Bird,
  Store,
  Car,
  CloudRain,
  Coffee,
  Waves,
  Train,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { SoundSource } from "@/types";
import { useSoundStore } from "@/store/useSoundStore";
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

interface SoundMarkerProps {
  source: SoundSource;
  onClick: () => void;
}

export function SoundMarker({ source, onClick }: SoundMarkerProps) {
  const soundState = useSoundStore((s) => s.soundStates[source.id]);
  const setHoveredSoundId = useSoundStore((s) => s.setHoveredSoundId);
  const [isHovered, setIsHovered] = useState(false);

  const IconComponent = iconMap[source.icon] || Bell;
  const isPlaying = soundState?.isPlaying;
  const currentGain = soundState?.currentGain || 0;

  const size = isPlaying ? 44 + currentGain * 12 : 38;
  const opacity = isPlaying ? 0.7 + currentGain * 0.3 : 0.6;

  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
      style={{
        left: `${source.x}%`,
        top: `${source.y}%`,
        zIndex: isPlaying ? 20 : isHovered ? 15 : 10,
      }}
      onClick={onClick}
      onMouseEnter={() => {
        setIsHovered(true);
        setHoveredSoundId(source.id);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        setHoveredSoundId(null);
      }}
    >
      {isPlaying && (
        <>
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full animate-ripple"
            style={{
              width: size,
              height: size,
              backgroundColor: source.color,
              opacity: 0.3,
              animationDelay: "0s",
            }}
          />
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full animate-ripple"
            style={{
              width: size,
              height: size,
              backgroundColor: source.color,
              opacity: 0.2,
              animationDelay: "0.5s",
            }}
          />
        </>
      )}

      <div
        className={cn(
          "relative rounded-full flex items-center justify-center transition-all duration-300",
          source.glowClass,
          isPlaying ? "animate-breathe" : "hover:scale-110",
        )}
        style={{
          width: size,
          height: size,
          background: `radial-gradient(circle at 30% 30%, ${source.color}ee, ${source.color}88)`,
          opacity,
          boxShadow: `0 0 ${isPlaying ? 25 + currentGain * 20 : 12}px ${source.color}${
            isPlaying ? "88" : "44"
          }`,
        }}
      >
        {isPlaying ? (
          <Volume2 size={size * 0.45} className="text-white drop-shadow-lg" />
        ) : (
          <IconComponent
            size={size * 0.45}
            className="text-white drop-shadow-lg"
          />
        )}
      </div>

      {isHovered && (
        <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-3 pointer-events-none">
          <div className="glass-panel px-3 py-2 whitespace-nowrap">
            <div className="text-sm font-medium text-white">{source.name}</div>
            <div className="text-xs text-white/50 mt-0.5">
              {isPlaying ? "点击静音" : "点击播放"}
            </div>
            <div
              className="absolute left-1/2 -translate-x-1/2 -bottom-1.5 w-3 h-3 rotate-45"
              style={{
                backgroundColor: "rgba(30, 41, 59, 0.4)",
                borderRight: "1px solid rgba(255,255,255,0.1)",
                borderBottom: "1px solid rgba(255,255,255,0.1)",
              }}
            />
          </div>
        </div>
      )}

      {!isPlaying && (
        <div
          className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
          style={{
            boxShadow: `0 0 30px ${source.color}88, inset 0 0 15px ${source.color}33`,
          }}
        />
      )}
    </div>
  );
}
