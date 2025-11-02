
import React from 'react';

interface ScriptEditorProps {
  script: string;
  setScript: (script: string) => void;
}

export const ScriptEditor: React.FC<ScriptEditorProps> = ({ script, setScript }) => {
  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 h-full flex flex-col">
      <h2 className="text-2xl font-bold text-white mb-4">Editor de Roteiro</h2>
      <textarea
        value={script}
        onChange={(e) => setScript(e.target.value)}
        placeholder="Seu roteiro aparecerá aqui..."
        className="w-full h-full flex-grow bg-gray-900 border border-gray-600 rounded-lg p-4 text-gray-200 focus:ring-2 focus:ring-cyan-500 focus:outline-none resize-none min-h-[300px]"
      />
    </div>
  );
};
