import { useRef, useEffect, useCallback } from "react";
import type { SoundSource, ActiveAudioNode } from "@/types";
import {
  createNoiseBuffer,
  calculateDistance,
  calculateGainFromDistance,
  smoothTransition,
} from "@/utils/audio";
import { useSoundStore } from "@/store/useSoundStore";
import { soundSources } from "@/data/soundSources";

export function useAudioEngine() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const activeNodesRef = useRef<Map<string, ActiveAudioNode>>(new Map());
  const animationFrameRef = useRef<number | null>(null);

  const listenerPosition = useSoundStore((s) => s.listenerPosition);
  const soundStates = useSoundStore((s) => s.soundStates);
  const masterVolume = useSoundStore((s) => s.masterVolume);
  const setSoundGain = useSoundStore((s) => s.setSoundGain);

  const initAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext
      )();
      masterGainRef.current = audioContextRef.current.createGain();
      masterGainRef.current.gain.value = masterVolume;
      masterGainRef.current.connect(audioContextRef.current.destination);
    }
    if (audioContextRef.current.state === "suspended") {
      audioContextRef.current.resume();
    }
    return audioContextRef.current;
  }, [masterVolume]);

  const createSoundSource = useCallback(
    (source: SoundSource): ActiveAudioNode => {
      const ctx = audioContextRef.current!;
      const gainNode = ctx.createGain();
      gainNode.gain.value = 0;
      gainNode.connect(masterGainRef.current!);

      const nodes: ActiveAudioNode = {
        oscillators: [],
        noiseSources: [],
        gainNode,
      };

      if (source.soundConfig.filterFrequency) {
        const filterNode = ctx.createBiquadFilter();
        filterNode.type = "lowpass";
        filterNode.frequency.value = source.soundConfig.filterFrequency;
        filterNode.Q.value = source.soundConfig.filterQ || 1;
        filterNode.connect(gainNode);
        nodes.filterNode = filterNode;
      }

      const outputTarget = nodes.filterNode || gainNode;

      if (source.soundConfig.waveform) {
        const freqs = [source.soundConfig.baseFrequency];
        if (source.soundConfig.secondaryFrequency) {
          freqs.push(source.soundConfig.secondaryFrequency);
        }

        freqs.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          osc.type = source.soundConfig.waveform || "sine";
          osc.frequency.value = freq;

          if (
            source.soundConfig.vibratoRate &&
            source.soundConfig.vibratoDepth
          ) {
            const lfo = ctx.createOscillator();
            const lfoGain = ctx.createGain();
            lfo.frequency.value = source.soundConfig.vibratoRate + idx * 0.5;
            lfoGain.gain.value = source.soundConfig.vibratoDepth;
            lfo.connect(lfoGain);
            lfoGain.connect(osc.frequency);
            lfo.start();
            nodes.lfoNodes = nodes.lfoNodes || [];
            nodes.lfoGains = nodes.lfoGains || [];
            nodes.lfoNodes.push(lfo);
            nodes.lfoGains.push(lfoGain);
          }

          osc.connect(outputTarget);
          osc.start();
          nodes.oscillators.push(osc);
        });

        if (source.soundConfig.pulseRate) {
          const pulseLfo = ctx.createOscillator();
          const pulseGain = ctx.createGain();
          pulseLfo.type = "sine";
          pulseLfo.frequency.value = source.soundConfig.pulseRate;
          pulseGain.gain.value = 0.6;
          pulseLfo.connect(pulseGain);
          pulseGain.connect(gainNode.gain);
          pulseLfo.start();
          nodes.lfoNodes = nodes.lfoNodes || [];
          nodes.lfoGains = nodes.lfoGains || [];
          nodes.lfoNodes.push(pulseLfo);
          nodes.lfoGains.push(pulseGain);
        }
      }

      if (source.soundConfig.useNoise) {
        const noiseBuffer = createNoiseBuffer(
          ctx,
          source.soundConfig.noiseType || "white",
          3,
        );
        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = noiseBuffer;
        noiseSource.loop = true;

        const noiseGain = ctx.createGain();
        noiseGain.gain.value = source.soundConfig.waveform ? 0.3 : 0.8;
        noiseSource.connect(noiseGain);
        noiseGain.connect(outputTarget);
        noiseSource.start();
        nodes.noiseSources.push(noiseSource);
      }

      return nodes;
    },
    [],
  );

  const startSound = useCallback(
    (source: SoundSource) => {
      const ctx = initAudioContext();
      if (!ctx || activeNodesRef.current.has(source.id)) return;

      const nodes = createSoundSource(source);
      activeNodesRef.current.set(source.id, nodes);

      const { attack } = source.soundConfig;
      const baseVol = soundStates[source.id]?.volume || 0.7;
      const dist = calculateDistance(
        listenerPosition.x,
        listenerPosition.y,
        source.x,
        source.y,
      );
      const targetGain = calculateGainFromDistance(dist, baseVol);

      const now = ctx.currentTime;
      nodes.gainNode.gain.cancelScheduledValues(now);
      nodes.gainNode.gain.setValueAtTime(0, now);
      nodes.gainNode.gain.linearRampToValueAtTime(targetGain, now + attack);
    },
    [createSoundSource, initAudioContext, listenerPosition, soundStates],
  );

  const stopSound = useCallback((sourceId: string) => {
    const ctx = audioContextRef.current;
    const nodes = activeNodesRef.current.get(sourceId);
    if (!ctx || !nodes) return;

    const source = soundSources.find((s) => s.id === sourceId);
    const release = source?.soundConfig.release || 0.5;

    smoothTransition(nodes.gainNode, 0, ctx, release);

    setTimeout(
      () => {
        nodes.oscillators.forEach((osc) => {
          try {
            osc.stop();
          } catch {
            /* noop */
          }
        });
        nodes.lfoNodes?.forEach((osc) => {
          try {
            osc.stop();
          } catch {
            /* noop */
          }
        });
        nodes.noiseSources.forEach((ns) => {
          try {
            ns.stop();
          } catch {
            /* noop */
          }
        });
        activeNodesRef.current.delete(sourceId);
      },
      release * 1000 + 50,
    );
  }, []);

  useEffect(() => {
    const updateGains = () => {
      const ctx = audioContextRef.current;
      if (!ctx) {
        animationFrameRef.current = requestAnimationFrame(updateGains);
        return;
      }

      soundSources.forEach((source) => {
        const nodes = activeNodesRef.current.get(source.id);
        if (!nodes) return;

        const baseVol = soundStates[source.id]?.volume || 0.7;
        const dist = calculateDistance(
          listenerPosition.x,
          listenerPosition.y,
          source.x,
          source.y,
        );
        const targetGain = calculateGainFromDistance(dist, baseVol);
        setSoundGain(source.id, targetGain);
        smoothTransition(nodes.gainNode, targetGain, ctx, 0.08);
      });

      animationFrameRef.current = requestAnimationFrame(updateGains);
    };

    animationFrameRef.current = requestAnimationFrame(updateGains);
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [listenerPosition, soundStates, setSoundGain]);

  useEffect(() => {
    const ctx = audioContextRef.current;
    if (ctx && masterGainRef.current) {
      smoothTransition(masterGainRef.current, masterVolume, ctx, 0.1);
    }
  }, [masterVolume]);

  useEffect(() => {
    soundSources.forEach((source) => {
      const isPlaying = soundStates[source.id]?.isPlaying;
      const hasNode = activeNodesRef.current.has(source.id);

      if (isPlaying && !hasNode) {
        startSound(source);
      } else if (!isPlaying && hasNode) {
        stopSound(source.id);
      }
    });
  }, [soundStates, startSound, stopSound]);

  useEffect(() => {
    return () => {
      activeNodesRef.current.forEach((_nodes, id) => {
        stopSound(id);
      });
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [stopSound]);

  return { initAudioContext };
}
