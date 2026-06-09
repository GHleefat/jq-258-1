import { useRef } from "react";
import { SoundMarker } from "./SoundMarker";
import { ListenerIcon } from "./ListenerIcon";
import { soundSources } from "@/data/soundSources";
import { useSoundStore } from "@/store/useSoundStore";

export function CityMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const toggleSound = useSoundStore((s) => s.toggleSound);

  return (
    <div className="relative w-full h-full flex items-center justify-center p-8 md:p-16">
      <div
        ref={containerRef}
        className="relative w-full max-w-5xl aspect-[16/10]"
      >
        <svg
          viewBox="0 0 1000 620"
          className="absolute inset-0 w-full h-full city-outline"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="cityFill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1e3a5f" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="riverFill" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.15" />
              <stop offset="50%" stopColor="#60a5fa" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0.15" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <path
            d="M 80 120 
               Q 60 200 100 280 
               Q 40 340 80 420 
               Q 60 480 130 540 
               L 220 560 
               Q 280 590 360 550 
               Q 440 580 520 540 
               Q 600 580 680 550 
               Q 780 570 850 520 
               Q 920 480 940 400 
               Q 960 320 920 250 
               Q 960 180 900 120 
               Q 820 60 720 100 
               Q 620 50 520 90 
               Q 420 40 320 100 
               Q 200 50 80 120 Z"
            fill="url(#cityFill)"
            stroke="#60a5fa"
            strokeWidth="2"
            strokeOpacity="0.4"
            filter="url(#glow)"
            className="animate-draw-line"
            style={{
              strokeDasharray: 1000,
            }}
          />

          <path
            d="M 720 160 
               Q 780 200 800 280 
               Q 830 350 800 430 
               Q 820 480 770 500"
            fill="none"
            stroke="url(#riverFill)"
            strokeWidth="25"
            strokeLinecap="round"
            opacity="0.6"
          />
          <path
            d="M 720 160 
               Q 780 200 800 280 
               Q 830 350 800 430 
               Q 820 480 770 500"
            fill="none"
            stroke="#34d399"
            strokeWidth="2"
            strokeOpacity="0.4"
            strokeDasharray="8 12"
          />

          <g
            stroke="#60a5fa"
            strokeWidth="1.5"
            strokeOpacity="0.25"
            fill="none"
          >
            <rect x="150" y="200" width="60" height="80" rx="2" />
            <rect x="230" y="180" width="45" height="100" rx="2" />
            <rect x="290" y="220" width="70" height="60" rx="2" />
            <rect x="380" y="160" width="50" height="120" rx="2" />
            <rect x="450" y="200" width="80" height="80" rx="2" />
            <rect x="550" y="150" width="55" height="130" rx="2" />
            <rect x="620" y="190" width="65" height="90" rx="2" />
            <rect x="180" y="380" width="90" height="70" rx="2" />
            <rect x="290" y="350" width="60" height="100" rx="2" />
            <rect x="370" y="390" width="75" height="60" rx="2" />
            <rect x="470" y="360" width="55" height="90" rx="2" />
            <rect x="545" y="400" width="80" height="50" rx="2" />
            <rect x="640" y="350" width="60" height="100" rx="2" />
          </g>

          <g stroke="#fbbf24" strokeWidth="1" strokeOpacity="0.2">
            {[
              [170, 220],
              [190, 220],
              [240, 200],
              [260, 200],
              [310, 240],
              [340, 240],
              [395, 180],
              [415, 180],
              [470, 220],
              [500, 220],
              [565, 170],
              [585, 170],
              [640, 210],
              [665, 210],
              [200, 400],
              [240, 400],
              [310, 370],
              [330, 370],
              [390, 410],
              [420, 410],
              [485, 380],
              [505, 380],
              [570, 420],
              [600, 420],
              [660, 370],
              [680, 370],
            ].map(([x, y], i) => (
              <rect
                key={i}
                x={x}
                y={y}
                width="8"
                height="8"
                fill="#fbbf24"
                fillOpacity="0.15"
              />
            ))}
          </g>

          <g fill="#10b981" fillOpacity="0.08">
            <ellipse cx="620" cy="160" rx="90" ry="55" />
            <ellipse cx="640" cy="130" rx="50" ry="30" />
          </g>
          <g fill="#10b981" fillOpacity="0.08">
            <ellipse cx="160" cy="340" rx="40" ry="30" />
          </g>

          <g
            stroke="#fbbf24"
            strokeWidth="1"
            strokeOpacity="0.15"
            strokeDasharray="3 6"
          >
            <line x1="100" y1="310" x2="900" y2="310" />
            <line x1="500" y1="100" x2="500" y2="540" />
            <line x1="100" y1="450" x2="700" y2="450" />
            <line x1="300" y1="100" x2="300" y2="540" />
            <line x1="750" y1="100" x2="750" y2="540" />
          </g>
        </svg>

        {soundSources.map((source) => (
          <SoundMarker
            key={source.id}
            source={source}
            onClick={() => toggleSound(source.id)}
          />
        ))}

        <ListenerIcon containerRef={containerRef} />
      </div>
    </div>
  );
}
