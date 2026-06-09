import { Volume2, VolumeX, Volume1 } from "lucide-react";
import { cn } from "@/lib/utils";

interface VolumeSliderProps {
  value: number;
  onChange: (value: number) => void;
  color?: string;
  showIcon?: boolean;
}

export function VolumeSlider({
  value,
  onChange,
  color = "#fbbf24",
  showIcon = true,
}: VolumeSliderProps) {
  const Icon = value === 0 ? VolumeX : value < 0.5 ? Volume1 : Volume2;

  return (
    <div className="flex items-center gap-2">
      {showIcon && <Icon size={16} className="text-white/50 shrink-0" />}
      <div className="relative flex-1 h-5 flex items-center">
        <div className="absolute left-0 h-1 rounded-full bg-white/10 w-full" />
        <div
          className="absolute left-0 h-1 rounded-full transition-all"
          style={{
            width: `${value * 100}%`,
            background: `linear-gradient(90deg, ${color}cc, ${color})`,
            boxShadow: `0 0 8px ${color}66`,
          }}
        />
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className={cn("absolute inset-0 w-full opacity-0 cursor-pointer h-5")}
          style={{
            WebkitAppearance: "slider-horizontal",
          }}
        />
        <div
          className="absolute w-3.5 h-3.5 rounded-full pointer-events-none transition-transform"
          style={{
            left: `calc(${value * 100}% - 7px)`,
            background: `radial-gradient(circle at 30% 30%, ${color}, ${color}dd)`,
            boxShadow: `0 0 10px ${color}aa`,
            transform: "translateX(-50%)",
          }}
        />
      </div>
    </div>
  );
}
