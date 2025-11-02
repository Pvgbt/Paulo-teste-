import React, { useState, useRef } from 'react';
import { VoiceOption, Emotion } from '../types';
import { generateTtsAudio } from '../services/geminiService';
import { decode, decodeAudioData } from '../utils/audioUtils';
import { PlayIcon } from './icons/PlayIcon';
import { StopIcon } from './icons/StopIcon';

interface TtsPanelProps {
  script: string;
}

const backgroundTracks = [
  { name: 'Nenhuma', url: '' },
  { name: 'Inovação Inspiradora', url: 'https://storage.googleapis.com/maker-media-project-250813.appspot.com/demos/codelab-music-mixer/pixtape-after-the-rain.mp3' },
  { name: 'Momento de Foco', url: 'https://storage.googleapis.com/maker-media-project-250813.appspot.com/demos/codelab-music-mixer/pixtape-puzzles.mp3' },
  { name: 'Batida Eletrizante', url: 'https://storage.googleapis.com/maker-media-project-250813.appspot.com/demos/codelab-music-mixer/pixtape-boss-fight.mp3' },
];

export const TtsPanel: React.FC<TtsPanelProps> = ({ script }) => {
  const [voice, setVoice] = useState<VoiceOption>(VoiceOption.Kore);
  const [emotion, setEmotion] = useState<Emotion>(Emotion.Neutral);
  const [backgroundMusic, setBackgroundMusic] = useState<string>(backgroundTracks[0].url);
  const [musicVolume, setMusicVolume] = useState<number>(0.2);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<{
    voiceSource: AudioBufferSourceNode | null;
    musicSource: AudioBufferSourceNode | null;
    musicGainNode: GainNode | null;
  }>({
    voiceSource: null,
    musicSource: null,
    musicGainNode: null,
  });

  const stopPlayback = () => {
    if (sourceRef.current.voiceSource) {
      try { sourceRef.current.voiceSource.stop(); } catch (e) { /* Already stopped */ }
      sourceRef.current.voiceSource.disconnect();
    }
    if (sourceRef.current.musicSource) {
      try { sourceRef.current.musicSource.stop(); } catch (e) { /* Already stopped */ }
      sourceRef.current.musicSource.disconnect();
    }
    if (sourceRef.current.musicGainNode) {
      sourceRef.current.musicGainNode.disconnect();
    }
    sourceRef.current = { voiceSource: null, musicSource: null, musicGainNode: null };
    setIsPlaying(false);
  };

  const handleGenerateAndPlay = async () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }

    if (!script.trim()) {
      setError("O roteiro não pode estar vazio.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        await audioContextRef.current.close();
      }
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const audioCtx = audioContextRef.current;

      const ttsPromise = generateTtsAudio(script, voice, emotion);
      const musicPromise = backgroundMusic
        ? fetch(backgroundMusic)
            .then(res => {
              if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
              return res.arrayBuffer();
            })
            .then(arrayBuffer => audioCtx.decodeAudioData(arrayBuffer))
        : Promise.resolve(null);

      const [base64Audio, musicBuffer] = await Promise.all([ttsPromise, musicPromise]);

      if (!base64Audio) {
        throw new Error("A API não retornou áudio.");
      }

      const ttsData = decode(base64Audio);
      const voiceBuffer = await decodeAudioData(ttsData, audioCtx, 24000, 1);

      const voiceSource = audioCtx.createBufferSource();
      voiceSource.buffer = voiceBuffer;
      voiceSource.connect(audioCtx.destination);
      sourceRef.current.voiceSource = voiceSource;

      if (musicBuffer) {
        const musicSource = audioCtx.createBufferSource();
        musicSource.buffer = musicBuffer;
        musicSource.loop = true;
        
        const musicGainNode = audioCtx.createGain();
        musicGainNode.gain.value = musicVolume;
        musicSource.connect(musicGainNode).connect(audioCtx.destination);
        
        sourceRef.current.musicSource = musicSource;
        sourceRef.current.musicGainNode = musicGainNode;
      }

      voiceSource.onended = () => {
        if (sourceRef.current.musicSource && sourceRef.current.musicGainNode) {
          const gain = sourceRef.current.musicGainNode.gain;
          gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.0);
          try {
            sourceRef.current.musicSource.stop(audioCtx.currentTime + 1.0);
          } catch(e) { /* Already stopped */ }
        }
        setIsPlaying(false);
      };
      
      voiceSource.start();
      if (sourceRef.current.musicSource) {
        sourceRef.current.musicSource.start();
      }
      setIsPlaying(true);

    } catch (err) {
      console.error(err);
      setError("Falha ao gerar ou reproduzir o áudio. Tente novamente.");
      stopPlayback();
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
      <h3 className="text-xl font-bold text-white mb-4">Gerador de Locução (TTS)</h3>

      <div className="space-y-4">
        <div>
          <label htmlFor="voice-select" className="block text-sm font-medium text-gray-400 mb-1">Voz</label>
          <select
            id="voice-select"
            value={voice}
            onChange={(e) => setVoice(e.target.value as VoiceOption)}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-white focus:ring-cyan-500 focus:border-cyan-500"
          >
            {Object.values(VoiceOption).map(v => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="emotion-select" className="block text-sm font-medium text-gray-400 mb-1">Tom / Emoção</label>
          <select
            id="emotion-select"
            value={emotion}
            onChange={(e) => setEmotion(e.target.value as Emotion)}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-white focus:ring-cyan-500 focus:border-cyan-500"
          >
            {Object.values(Emotion).map(e => <option key={e} value={e}>{e.charAt(0).toUpperCase() + e.slice(1)}</option>)}
          </select>
        </div>
      </div>
      
      <div className="mt-6 space-y-4">
        <div>
          <label htmlFor="music-select" className="block text-sm font-medium text-gray-400 mb-1">Trilha de Fundo</label>
          <select
            id="music-select"
            value={backgroundMusic}
            onChange={(e) => setBackgroundMusic(e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-white focus:ring-cyan-500 focus:border-cyan-500"
            aria-label="Selecionar trilha de fundo"
          >
            {backgroundTracks.map(track => <option key={track.name} value={track.url}>{track.name}</option>)}
          </select>
        </div>
        {backgroundMusic && (
          <div>
            <label htmlFor="volume-slider" className="block text-sm font-medium text-gray-400 mb-1">Volume da Trilha ({Math.round(musicVolume * 100)}%)</label>
            <input
              id="volume-slider"
              type="range"
              min="0"
              max="0.8"
              step="0.05"
              value={musicVolume}
              onChange={(e) => {
                const newVolume = parseFloat(e.target.value);
                setMusicVolume(newVolume);
                if (sourceRef.current.musicGainNode) {
                    sourceRef.current.musicGainNode.gain.setValueAtTime(newVolume, audioContextRef.current?.currentTime ?? 0);
                }
              }}
              className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              aria-label="Volume da trilha de fundo"
            />
          </div>
        )}
      </div>

      <button
        onClick={handleGenerateAndPlay}
        disabled={isLoading}
        className="w-full mt-6 bg-cyan-500 hover:bg-cyan-600 disabled:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
        aria-live="polite"
      >
        {isLoading ? (
          <div className="w-6 h-6 border-4 border-t-transparent border-white rounded-full animate-spin"></div>
        ) : isPlaying ? (
          <><StopIcon className="w-5 h-5 mr-2" /> Parar Preview</>
        ) : (
          <><PlayIcon className="w-5 h-5 mr-2" /> Gerar e Ouvir Preview</>
        )}
      </button>

      {error && <p role="alert" className="text-red-400 mt-4 text-sm">{error}</p>}
    </div>
  );
};
