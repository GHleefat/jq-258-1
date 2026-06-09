export type SoundType = "nature" | "urban" | "traffic" | "market";

export interface SoundConfig {
  waveform?: OscillatorType;
  baseFrequency: number;
  modulationType?: "sine" | "noise" | "pulse";
  attack: number;
  release: number;
  filterFrequency?: number;
  filterQ?: number;
  useNoise?: boolean;
  noiseType?: "white" | "pink" | "brown";
  secondaryFrequency?: number;
  pulseRate?: number;
  vibratoRate?: number;
  vibratoDepth?: number;
}

export interface SoundSource {
  id: string;
  name: string;
  description: string;
  x: number;
  y: number;
  color: string;
  glowClass: string;
  icon: string;
  type: SoundType;
  soundConfig: SoundConfig;
}

export interface ListenerPosition {
  x: number;
  y: number;
}

export interface SoundState {
  isPlaying: boolean;
  volume: number;
  currentGain: number;
}

export interface ActiveAudioNode {
  oscillators: OscillatorNode[];
  noiseSources: AudioBufferSourceNode[];
  gainNode: GainNode;
  filterNode?: BiquadFilterNode;
  lfoNodes?: OscillatorNode[];
  lfoGains?: GainNode[];
}
