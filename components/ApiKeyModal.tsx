import React from 'react';
import { Key, ExternalLink } from 'lucide-react';

interface ApiKeyModalProps {
  isOpen: boolean;
  onSelectKey: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onSelectKey }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-6 text-center">
        <div className="mx-auto w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-6">
          <Key className="w-8 h-8 text-green-500" />
        </div>
        
        <h2 className="text-2xl font-bold text-white mb-2">API Key Required</h2>
        <p className="text-slate-400 mb-6">
          To generate ultra-premium 4K images with Gemini 3 Pro, you need to connect a paid billing project.
        </p>

        <button
          onClick={onSelectKey}
          className="w-full py-3 px-4 bg-green-600 hover:bg-green-500 text-white font-bold rounded-lg transition-all flex items-center justify-center gap-2 mb-4"
        >
          <Key className="w-5 h-5" />
          Select API Key
        </button>

        <div className="text-sm text-slate-500">
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-green-400 transition-colors"
          >
            Billing Documentation <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};
