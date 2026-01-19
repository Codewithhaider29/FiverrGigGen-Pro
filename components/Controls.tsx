import React, { useRef } from 'react';
import { GigConfig, NicheType, ThemeType, FocusMode, FontFamily, GenerationMode } from '../types';
import { NICHES, TECH_STACKS, FOCUS_MODES, THEMES, FONT_FAMILIES } from '../constants';
import { Layers, Briefcase, Code, Palette, User, Check, Zap, Type, Upload, X, Image as ImageIcon, Sparkles, PenTool } from 'lucide-react';

interface ControlsProps {
  config: GigConfig;
  onChange: (newConfig: GigConfig) => void;
  isGenerating: boolean;
  onGenerate: () => void;
}

export const Controls: React.FC<ControlsProps> = ({ config, onChange, isGenerating, onGenerate }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = <K extends keyof GigConfig>(key: K, value: GigConfig[K]) => {
    onChange({ ...config, [key]: value });
  };

  const toggleTech = (tech: string) => {
    const current = config.techStack;
    if (current.includes(tech)) {
      handleChange('techStack', current.filter(t => t !== tech));
    } else {
      if (current.length < 5) {
        handleChange('techStack', [...current, tech]);
      }
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          // Resize if too large to avoid hitting payload limits and ensure faster processing
          // Cap max dimension at 1536px
          const maxDim = 1536;
          let width = img.width;
          let height = img.height;
          
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            // Convert to JPEG to ensure Gemini compatibility (avoids AVIF/HEIC issues)
            const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
            handleChange('referenceImage', dataUrl);
          }
        };
        // Handle image loading errors
        img.onerror = () => {
          console.error("Failed to load image for conversion");
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const clearReferenceImage = () => {
    handleChange('referenceImage', null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Mode Switcher */}
      <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
        <button
          onClick={() => handleChange('mode', 'structured')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${
            config.mode === 'structured' 
              ? 'bg-slate-800 text-white shadow-sm' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4" /> Auto Builder
        </button>
        <button
          onClick={() => handleChange('mode', 'custom')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-all ${
            config.mode === 'custom' 
              ? 'bg-slate-800 text-white shadow-sm' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <PenTool className="w-4 h-4" /> Custom Prompt
        </button>
      </div>

      {config.mode === 'structured' ? (
        // STRUCTURED MODE UI
        <>
          {/* Service Title */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <Layers className="w-4 h-4 text-green-500" /> Service Title
            </label>
            <input
              type="text"
              value={config.serviceTitle}
              onChange={(e) => handleChange('serviceTitle', e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all placeholder-slate-600"
              placeholder="e.g. CUSTOM WEBSITE DESIGN"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Font Family */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                <Type className="w-4 h-4 text-green-500" /> Font Family
              </label>
              <div className="relative">
                 <select
                  value={config.fontFamily}
                  onChange={(e) => handleChange('fontFamily', e.target.value as FontFamily)}
                  className="w-full appearance-none bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-green-500 outline-none"
                >
                  {FONT_FAMILIES.map(f => <option key={f} value={f}>{f} (Extra Bold)</option>)}
                </select>
                 <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                  ▼
                </div>
              </div>
            </div>

            {/* Niche Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-green-500" /> Niche / Industry
              </label>
              <div className="relative">
                <select
                  value={config.niche}
                  onChange={(e) => handleChange('niche', e.target.value as NicheType)}
                  className="w-full appearance-none bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-green-500 outline-none"
                >
                  {NICHES.map(n => <option key={n} value={n}>{n}</option>)}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                  ▼
                </div>
              </div>
            </div>
          </div>

          {/* Focus Mode */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <Zap className="w-4 h-4 text-green-500" /> Style Focus
            </label>
            <div className="relative">
               <select
                value={config.focusMode}
                onChange={(e) => handleChange('focusMode', e.target.value as FocusMode)}
                className="w-full appearance-none bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-green-500 outline-none"
              >
                {FOCUS_MODES.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
               <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                ▼
              </div>
            </div>
          </div>

          {/* Tech Stack */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <Code className="w-4 h-4 text-green-500" /> Tech Stack (Max 5)
            </label>
            <div className="flex flex-wrap gap-2">
              {TECH_STACKS.map(tech => (
                <button
                  key={tech}
                  onClick={() => toggleTech(tech)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                    config.techStack.includes(tech)
                      ? 'bg-green-600/20 border-green-500 text-green-400'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  {tech}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Theme Toggle */}
            <div 
              onClick={() => handleChange('theme', config.theme === 'Dark' ? 'Light' : 'Dark')}
              className="cursor-pointer bg-slate-900 border border-slate-700 p-4 rounded-xl hover:border-green-500/50 transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-slate-300 flex items-center gap-2 cursor-pointer">
                  <Palette className="w-4 h-4 text-green-500" /> Theme
                </label>
                <div className={`w-10 h-5 rounded-full relative transition-colors ${config.theme === 'Dark' ? 'bg-slate-700' : 'bg-slate-400'}`}>
                  <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform ${config.theme === 'Dark' ? 'translate-x-5' : ''}`} />
                </div>
              </div>
              <p className="text-xs text-slate-500">{config.theme} Mode Active</p>
            </div>

            {/* Human Toggle */}
            <div 
              onClick={() => handleChange('includeHuman', !config.includeHuman)}
              className="cursor-pointer bg-slate-900 border border-slate-700 p-4 rounded-xl hover:border-green-500/50 transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-slate-300 flex items-center gap-2 cursor-pointer">
                  <User className="w-4 h-4 text-green-500" /> Human Model
                </label>
                <div className={`w-5 h-5 border rounded flex items-center justify-center transition-colors ${config.includeHuman ? 'bg-green-600 border-green-600' : 'border-slate-600'}`}>
                  {config.includeHuman && <Check className="w-3.5 h-3.5 text-white" />}
                </div>
              </div>
              <p className="text-xs text-slate-500">{config.includeHuman ? 'Included' : 'Hidden'}</p>
            </div>
          </div>
        </>
      ) : (
        // CUSTOM MODE UI
        <div className="space-y-4">
           <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <PenTool className="w-4 h-4 text-green-500" /> Describe your image
            </label>
            <textarea
              value={config.customPrompt}
              onChange={(e) => handleChange('customPrompt', e.target.value)}
              className="w-full h-40 bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all placeholder-slate-600 resize-none"
              placeholder="E.g. A futuristic workspace with a cat sleeping on a gaming keyboard, neon purple lighting, 8k resolution, photorealistic..."
            />
            <p className="text-xs text-slate-500">
              We will still apply our "Anti-AI" filters to ensure your custom prompt looks professional and photorealistic.
            </p>
          </div>
        </div>
      )}

      {/* Reference Image Upload (Available in BOTH modes) */}
      <div className="space-y-2 pt-2 border-t border-slate-800">
        <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-green-500" /> Reference Image (Optional)
        </label>
        
        {!config.referenceImage ? (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="w-full border-2 border-dashed border-slate-700 hover:border-green-500/50 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all bg-slate-950/50 hover:bg-slate-900"
          >
            <Upload className="w-8 h-8 text-slate-500 mb-2" />
            <p className="text-sm text-slate-400">Click to upload sample image</p>
            <p className="text-xs text-slate-600 mt-1">Use as style/layout reference</p>
            <input 
              ref={fileInputRef}
              type="file" 
              accept="image/png, image/jpeg, image/jpg, image/webp"
              onChange={handleImageUpload} 
              className="hidden" 
            />
          </div>
        ) : (
          <div className="relative w-full p-2 border border-slate-700 rounded-xl bg-slate-950">
            <div className="flex items-center gap-3">
              <img 
                src={config.referenceImage} 
                alt="Reference" 
                className="w-16 h-16 object-cover rounded-lg border border-slate-800"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">Reference Image Active</p>
                <p className="text-xs text-green-400">Will be used for style matching</p>
              </div>
              <button 
                onClick={clearReferenceImage}
                className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-red-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>

      <button
        onClick={onGenerate}
        disabled={isGenerating || (config.mode === 'custom' && !config.customPrompt.trim())}
        className="w-full py-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-green-900/20 transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 text-lg"
      >
        {isGenerating ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Generating...
          </>
        ) : (
          <>
            <Zap className="w-5 h-5 fill-current" /> {config.mode === 'custom' ? 'Generate from Prompt' : 'Generate Gig Image'}
          </>
        )}
      </button>
    </div>
  );
};