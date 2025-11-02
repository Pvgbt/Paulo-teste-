
import React, { useState } from 'react';

interface VoiceCloneModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VoiceCloneModal: React.FC<VoiceCloneModalProps> = ({ isOpen, onClose }) => {
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [uploading, setUploading] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAudioFile(e.target.files[0]);
    }
  };

  const handleSubmit = () => {
    if (!audioFile || !consent) {
        alert("Por favor, carregue uma amostra de áudio e confirme o consentimento.");
        return;
    }
    setUploading(true);
    // Simulação de upload e clonagem
    setTimeout(() => {
        alert("Amostra enviada para clonagem! Você será notificado quando a nova voz estiver pronta.");
        setUploading(false);
        onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-gray-800 rounded-xl p-8 border border-gray-700 w-full max-w-lg text-white" onClick={e => e.stopPropagation()}>
        <h2 className="text-2xl font-bold mb-4">Iniciar Clonagem de Voz</h2>
        <p className="text-gray-400 mb-6">Carregue uma amostra de áudio de alta qualidade (WAV/MP3, sem ruído de fundo) e o documento de consentimento.</p>

        <div className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Amostra de Áudio</label>
                <input 
                    type="file" 
                    accept="audio/wav, audio/mpeg"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-500 file:text-white hover:file:bg-purple-600"
                />
                {audioFile && <p className="text-xs text-gray-500 mt-1">{audioFile.name}</p>}
            </div>

            <div className="relative flex items-start">
                <div className="flex items-center h-5">
                    <input
                        id="consent"
                        name="consent"
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                        className="focus:ring-purple-500 h-4 w-4 text-purple-600 bg-gray-700 border-gray-600 rounded"
                    />
                </div>
                <div className="ml-3 text-sm">
                    <label htmlFor="consent" className="font-medium text-gray-300">
                        Confirmo que tenho os direitos legais para usar esta voz e consinto com os termos de serviço para clonagem de voz.
                    </label>
                </div>
            </div>
        </div>

        <div className="mt-8 flex justify-end space-x-4">
          <button onClick={onClose} className="py-2 px-4 rounded-lg bg-gray-600 hover:bg-gray-500 transition-colors">
            Cancelar
          </button>
          <button 
            onClick={handleSubmit}
            disabled={!audioFile || !consent || uploading}
            className="py-2 px-4 rounded-lg bg-purple-600 hover:bg-purple-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors flex items-center"
          >
            {uploading ? (
                <>
                <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin mr-2"></div>
                Enviando...
                </>
            ) : "Iniciar Clonagem"}
          </button>
        </div>
      </div>
    </div>
  );
};
