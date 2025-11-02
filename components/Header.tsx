
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-10">
      <div className="max-w-screen-2xl mx-auto px-4 md:px-8 py-4">
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Estúdio de Locução <span className="text-cyan-400">AI</span>
        </h1>
        <p className="text-sm text-gray-400">Powered by Gemini</p>
      </div>
    </header>
  );
};
