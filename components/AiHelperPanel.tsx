
import React, { useState } from 'react';
import { analyzeScriptWithThinking } from '../services/geminiService';
import { BrainIcon } from './icons/BrainIcon';

interface AiHelperPanelProps {
  currentScript: string;
  updateScript: (newScript: string) => void;
}

export const AiHelperPanel: React.FC<AiHelperPanelProps> = ({ currentScript, updateScript }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiResponse, setAiResponse] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!prompt.trim()) {
      setError("Por favor, insira uma instrução.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setAiResponse(null);

    try {
      const response = await analyzeScriptWithThinking(currentScript, prompt);
      setAiResponse(response);
    } catch (err) {
      console.error(err);
      setError("Ocorreu um erro ao processar sua solicitação.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyToScript = () => {
    if (aiResponse) {
      updateScript(aiResponse);
      setAiResponse(null);
      setPrompt('');
    }
  };

  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
      <h3 className="text-xl font-bold text-white mb-4 flex items-center">
        <BrainIcon className="w-6 h-6 mr-2 text-cyan-400" />
        Assistente de Roteiro
      </h3>
      <p className="text-gray-400 text-sm mb-4">
        Use o poder de raciocínio do Gemini 2.5 Pro para tarefas complexas, como adaptar o texto para uma duração específica ou sugerir emoções.
      </p>

      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Ex: Adapte o roteiro para durar 30 segundos, com um tom mais animado."
        className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-white focus:ring-cyan-500 focus:border-cyan-500 resize-none"
        rows={3}
      />
      
      <button
        onClick={handleSubmit}
        disabled={isLoading}
        className="w-full mt-4 bg-gray-600 hover:bg-gray-500 disabled:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
      >
        {isLoading ? (
          <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
        ) : (
          "Analisar (Enable Thinking)"
        )}
      </button>

      {error && <p className="text-red-400 mt-4 text-sm">{error}</p>}

      {aiResponse && (
        <div className="mt-4 bg-gray-900/50 p-4 rounded-lg border border-gray-700">
          <p className="text-white font-semibold mb-2">Sugestão do Assistente:</p>
          <p className="text-gray-300 whitespace-pre-wrap text-sm">{aiResponse}</p>
          <button
            onClick={handleApplyToScript}
            className="w-full mt-4 bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200"
          >
            Aplicar ao Roteiro
          </button>
        </div>
      )}
    </div>
  );
};
