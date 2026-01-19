import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Controls } from './components/Controls';
import { Preview } from './components/Preview';
import { ApiKeyModal } from './components/ApiKeyModal';
import { GigConfig } from './types';
import { DEFAULT_CONFIG } from './constants';
import { generateGigImage } from './services/geminiService';
import { Rocket } from 'lucide-react';

const App: React.FC = () => {
  const [config, setConfig] = useState<GigConfig>(DEFAULT_CONFIG);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [apiKeyReady, setApiKeyReady] = useState(false);

  // Check API key status on mount
  useEffect(() => {
    const checkApiKey = async () => {
      // If process.env.API_KEY is present (development), we skip the modal
      if (process.env.API_KEY) {
        setApiKeyReady(true);
        return;
      }
      
      if (window.aistudio && window.aistudio.hasSelectedApiKey) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (hasKey) {
          setApiKeyReady(true);
        } else {
          setShowKeyModal(true);
        }
      } else {
        // Fallback for environments without the wrapper, assume key might be handled externally or let it fail
        console.warn("AI Studio wrapper not found. Assuming dev environment or external key handling.");
        setApiKeyReady(true); 
      }
    };
    checkApiKey();
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio && window.aistudio.openSelectKey) {
      try {
        await window.aistudio.openSelectKey();
        setShowKeyModal(false);
        setApiKeyReady(true);
        // Clear previous errors when selecting a new key
        setError(null);
      } catch (err) {
        console.error("Failed to select key:", err);
        setError("Failed to select API key. Please try again.");
      }
    }
  };

  const handleGenerate = async () => {
    if (!apiKeyReady) {
      setShowKeyModal(true);
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const url = await generateGigImage(config);
      setImageUrl(url);
    } catch (err: any) {
      const errorMessage = err.message || JSON.stringify(err);
      
      // Check for common permission/key errors
      if (
        errorMessage.includes("Requested entity was not found") || 
        errorMessage.includes("403") || 
        errorMessage.includes("PERMISSION_DENIED") ||
        errorMessage.includes("The caller does not have permission")
      ) {
         setApiKeyReady(false);
         setShowKeyModal(true);
         setError("Access denied. You must select a PAID API Key (Billing Enabled) to use the Pro model.");
      } else {
         setError(errorMessage || "Failed to generate image. Try again.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      <ApiKeyModal isOpen={showKeyModal} onSelectKey={handleSelectKey} />

      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-700 rounded-xl flex items-center justify-center shadow-lg shadow-green-900/20">
              <Rocket className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                FiverrGigGen <span className="text-green-500">Pro</span>
              </h1>
              <p className="text-xs text-slate-500 font-medium tracking-wide">AI THUMBNAIL GENERATOR</p>
            </div>
          </div>
          <div className="hidden md:block text-xs font-mono text-slate-600 border border-slate-800 px-3 py-1 rounded-full">
            Powered by Gemini 3 Pro
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Panel: Controls */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
              <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
                <span className="w-1 h-6 bg-green-500 rounded-full"></span>
                Configuration
              </h2>
              <Controls 
                config={config} 
                onChange={setConfig} 
                isGenerating={isGenerating}
                onGenerate={handleGenerate}
              />
            </div>

            <div className="bg-slate-900/30 border border-slate-800/50 rounded-xl p-4 text-xs text-slate-500 leading-relaxed">
              <strong className="text-slate-400">Pro Tip:</strong> Ensure your Service Title is short (2-4 words) for maximum readability on mobile devices.
            </div>
          </div>

          {/* Right Panel: Preview */}
          <div className="lg:col-span-7">
             <div className="sticky top-28 bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm min-h-[600px]">
               <Preview imageUrl={imageUrl} isLoading={isGenerating} error={error} />
             </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;
