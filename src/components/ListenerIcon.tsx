import { useRef, useState, useEffect, useCallback } from "react";
import { User } from "lucide-react";
import { useSoundStore } from "@/store/useSoundStore";

interface ListenerIconProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export function ListenerIcon({ containerRef }: ListenerIconProps) {
  const listenerPosition = useSoundStore((s) => s.listenerPosition);
  const setListenerPosition = useSoundStore((s) => s.setListenerPosition);

  const [isDragging, setIsDragging] = useState(false);
  const iconRef = useRef<HTMLDivElement>(null);

  const updatePositionFromEvent = useCallback(
    (clientX: number, clientY: number) => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * 100;
      const y = ((clientY - rect.top) / rect.height) * 100;

      setListenerPosition({
        x: Math.max(3, Math.min(97, x)),
        y: Math.max(3, Math.min(97, y)),
      });
    },
    [containerRef, setListenerPosition],
  );

  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (e: MouseEvent | TouchEvent) => {
      e.preventDefault();
      const point = "touches" in e ? e.touches[0] : (e as MouseEvent);
      updatePositionFromEvent(point.clientX, point.clientY);
    };

    const handleUp = () => setIsDragging(false);

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);
    window.addEventListener("touchmove", handleMove, { passive: false });
    window.addEventListener("touchend", handleUp);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
      window.removeEventListener("touchmove", handleMove);
      window.removeEventListener("touchend", handleUp);
    };
  }, [isDragging, updatePositionFromEvent]);

  return (
    <div
      ref={iconRef}
      className="absolute -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing z-30"
      style={{
        left: `${listenerPosition.x}%`,
        top: `${listenerPosition.y}%`,
      }}
      onMouseDown={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onTouchStart={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
    >
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="w-20 h-20 rounded-full border border-sky-glow/30 animate-ping-slow" />
      </div>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="w-14 h-14 rounded-full border border-sky-glow/50 animate-pulse-slow" />
      </div>

      <div
        className={`relative w-11 h-11 rounded-full flex items-center justify-center transition-all duration-150 ${
          isDragging ? "scale-110" : ""
        }`}
        style={{
          background: "radial-gradient(circle at 30% 30%, #60a5fa, #3b82f6)",
          boxShadow:
            "0 0 20px rgba(96, 165, 250, 0.6), 0 0 40px rgba(96, 165, 250, 0.3), inset 0 0 10px rgba(255, 255, 255, 0.2)",
        }}
      >
        <User size={20} className="text-white drop-shadow-md" />
      </div>

      <div className="absolute left-1/2 -translate-x-1/2 -bottom-6 whitespace-nowrap">
        <span className="text-[10px] text-sky-glow/80 font-medium tracking-wide">
          拖动我
        </span>
      </div>
    </div>
  );
}
