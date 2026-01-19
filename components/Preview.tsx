import React from 'react';
import { Download, Share2, Sparkles, AlertCircle } from 'lucide-react';

interface PreviewProps {
  imageUrl: string | null;
  isLoading: boolean;
  error: string | null;
}

export const Preview: React.FC<PreviewProps> = ({ imageUrl, isLoading, error }) => {
  const handleDownload = () => {
    if (!imageUrl) return;
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = 'fiverr-gig-image.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" /> Preview
        </h2>
        {imageUrl && !isLoading && (
          <div className="flex gap-2">
            <button 
              onClick={handleDownload}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm rounded-lg flex items-center gap-2 transition-colors border border-slate-700"
            >
              <Download className="w-4 h-4" /> Save
            </button>
          </div>
        )}
      </div>

      <div className="relative flex-1 bg-slate-900 border-2 border-dashed border-slate-700 rounded-2xl overflow-hidden flex items-center justify-center min-h-[400px]">
        {isLoading ? (
          <div className="absolute inset-0 bg-slate-900 z-10 flex flex-col items-center justify-center text-center p-8">
            <div className="relative w-24 h-24 mb-6">
              <div className="absolute inset-0 rounded-full border-4 border-slate-800"></div>
              <div className="absolute inset-0 rounded-full border-4 border-t-green-500 animate-spin"></div>
              <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-green-500 animate-pulse" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Creating Masterpiece</h3>
            <p className="text-slate-400 max-w-xs animate-pulse">
              Injecting creativity, rendering 4K pixels, and optimizing for high CTR...
            </p>
          </div>
        ) : error ? (
           <div className="text-center p-8 max-w-sm">
             <div className="mx-auto w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
                <AlertCircle className="w-8 h-8 text-red-500" />
             </div>
             <h3 className="text-lg font-bold text-white mb-2">Generation Failed</h3>
             <p className="text-slate-400 text-sm">{error}</p>
           </div>
        ) : imageUrl ? (
          <img 
            src={imageUrl} 
            alt="Generated Gig Cover" 
            className="w-full h-full object-contain animate-in fade-in zoom-in duration-500"
          />
        ) : (
          <div className="text-center p-8">
            <div className="mx-auto w-20 h-20 bg-slate-800 rounded-2xl rotate-3 mb-6 flex items-center justify-center opacity-50">
              <span className="text-3xl font-bold text-slate-600">Ai</span>
            </div>
            <p className="text-slate-500 font-medium">Configure options & click generate</p>
          </div>
        )}
      </div>

      <div className="mt-4 p-4 bg-slate-900/50 rounded-xl border border-slate-800 text-xs text-slate-500 flex justify-between">
        <span>Aspect Ratio: 1:1 (Fiverr Standard)</span>
        <span>Res: 1024x1024 (Preview)</span>
      </div>
    </div>
  );
};
