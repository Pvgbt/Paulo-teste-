
import React, { useState } from 'react';
import { Header } from './components/Header';
import { AudioRecorder } from './components/AudioRecorder';
import { ScriptEditor } from './components/ScriptEditor';
import { TtsPanel } from './components/TtsPanel';
import { AiHelperPanel } from './components/AiHelperPanel';
import { VoiceCloneModal } from './components/VoiceCloneModal';
import { SparkleIcon } from './components/icons/SparkleIcon';

export default function App() {
  const [script, setScript] = useState<string>("Bem-vindo ao Estúdio de Locução AI. Grave um áudio ou escreva um roteiro para começar.");
  const [isCloneModalOpen, setIsCloneModalOpen] = useState<boolean>(false);

  const handleTranscriptionComplete = (fullTranscription: string) => {
    setScript(fullTranscription);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      <Header />
      <main className="p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-screen-2xl mx-auto">
        {/* Coluna Principal */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          <AudioRecorder onTranscriptionUpdate={setScript} onTranscriptionComplete={handleTranscriptionComplete} />
          <ScriptEditor script={script} setScript={setScript} />
        </div>

        {/* Coluna Lateral */}
        <div className="lg:col-span-4 flex flex-col gap-8">
          <TtsPanel script={script} />
          <AiHelperPanel currentScript={script} updateScript={setScript} />
           <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                <SparkleIcon className="w-6 h-6 mr-2 text-purple-400" />
                Spark Voice Clone
              </h3>
              <p className="text-gray-400 mb-4 text-sm">
                Clone sua própria voz ou de um talento com autorização para gerar locuções ultra-realistas.
              </p>
              <button
                onClick={() => setIsCloneModalOpen(true)}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200"
              >
                Iniciar Clonagem de Voz
              </button>
            </div>
        </div>
      </main>
      <VoiceCloneModal isOpen={isCloneModalOpen} onClose={() => setIsCloneModalOpen(false)} />
    </div>
  );
}
