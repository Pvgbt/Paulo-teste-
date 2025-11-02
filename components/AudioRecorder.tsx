import React, { useState, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality } from '@google/genai';
import { MicIcon } from './icons/MicIcon';
import { StopIcon } from './icons/StopIcon';
import { createBlob } from '../utils/audioUtils';

interface AudioRecorderProps {
  onTranscriptionUpdate: (transcription: string) => void;
  onTranscriptionComplete: (fullTranscription: string) => void;
}

export const AudioRecorder: React.FC<AudioRecorderProps> = ({ onTranscriptionUpdate, onTranscriptionComplete }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  
  const currentTranscriptionRef = useRef<string>('');

  const stopRecording = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }
    if(sourceNodeRef.current) {
      sourceNodeRef.current.disconnect();
      sourceNodeRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
    }
    if (sessionPromiseRef.current) {
      sessionPromiseRef.current.then(session => session.close());
      sessionPromiseRef.current = null;
    }
    setIsRecording(false);
    setIsConnecting(false);
  }, []);

  const startRecording = async () => {
    setIsConnecting(true);
    setError(null);
    currentTranscriptionRef.current = '';
    onTranscriptionUpdate('Conectando ao microfone...');

    try {
      if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      // FIX: Correctly handle vendor-prefixed webkitAudioContext for Safari compatibility.
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      
      sessionPromiseRef.current = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            setIsConnecting(false);
            setIsRecording(true);
            onTranscriptionUpdate('Ouvindo... Fale agora.');
            sourceNodeRef.current = audioContextRef.current!.createMediaStreamSource(streamRef.current!);
            scriptProcessorRef.current = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
            
            scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              if (sessionPromiseRef.current) {
                sessionPromiseRef.current.then((session) => {
                    session.sendRealtimeInput({ media: pcmBlob });
                });
              }
            };
            sourceNodeRef.current.connect(scriptProcessorRef.current);
            scriptProcessorRef.current.connect(audioContextRef.current!.destination);
          },
          onmessage: (message: LiveServerMessage) => {
            if (message.serverContent?.inputTranscription) {
              const text = message.serverContent.inputTranscription.text;
              currentTranscriptionRef.current += text;
              onTranscriptionUpdate(currentTranscriptionRef.current);
            }
            if (message.serverContent?.turnComplete) {
              onTranscriptionComplete(currentTranscriptionRef.current);
              currentTranscriptionRef.current = '';
            }
          },
          onerror: (e: ErrorEvent) => {
            console.error('Live API Error:', e);
            setError('Erro de conexão. A gravação foi interrompida.');
            stopRecording();
          },
          onclose: () => {
             // Closed by server or user.
          },
        },
        config: {
          inputAudioTranscription: {},
        },
      });

    } catch (err) {
      console.error('Failed to start recording:', err);
      setError('Não foi possível acessar o microfone. Verifique as permissões.');
      setIsConnecting(false);
    }
  };


  const handleToggleRecording = () => {
    if (isRecording || isConnecting) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 flex flex-col items-center justify-center">
      <h2 className="text-2xl font-bold text-white mb-4">Gravação e Transcrição</h2>
      <p className="text-gray-400 mb-6 text-center">
        {isRecording ? "Gravação em andamento... Sua fala será transcrita em tempo real." : "Pressione o botão para começar a gravar sua locução."}
      </p>
      <button
        onClick={handleToggleRecording}
        disabled={isConnecting}
        className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ${
          isRecording ? 'bg-red-600 hover:bg-red-700 shadow-lg shadow-red-500/50' : 'bg-cyan-500 hover:bg-cyan-600 shadow-lg shadow-cyan-500/50'
        } disabled:bg-gray-600 disabled:cursor-not-allowed`}
      >
        {isConnecting ? (
            <div className="w-10 h-10 border-4 border-t-transparent border-white rounded-full animate-spin"></div>
        ) : isRecording ? (
          <StopIcon className="w-10 h-10 text-white" />
        ) : (
          <MicIcon className="w-10 h-10 text-white" />
        )}
      </button>
      {error && <p className="text-red-400 mt-4">{error}</p>}
    </div>
  );
};
