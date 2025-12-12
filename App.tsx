import React, { useState } from 'react';
import { Resolution, AspectRatio } from './types';
import { enhanceImage } from './services/geminiService';
import { Controls } from './components/Controls';
import { ImageWorkspace } from './components/ImageWorkspace';
import { AlertCircle, Terminal } from 'lucide-react';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Settings
  const [resolution, setResolution] = useState<Resolution>(Resolution.UHD_4K);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.SQUARE);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImage(reader.result as string);
        setGeneratedImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!originalImage) return;

    setIsProcessing(true);
    setError(null);

    // Using setTimeout to prevent UI freeze from blocking the loading state render
    setTimeout(async () => {
        try {
          const result = await enhanceImage(originalImage, resolution, aspectRatio);
          setGeneratedImage(result);
        } catch (err: any) {
          setError("Image trop volumineuse pour la mémoire. Réduisez la résolution.");
          console.error(err);
        } finally {
          setIsProcessing(false);
        }
    }, 200);
  };

  const handleClear = () => {
    setOriginalImage(null);
    setGeneratedImage(null);
    setError(null);
  };

  return (
    <div className="flex h-screen bg-[#111827] text-slate-200 overflow-hidden font-sans selection:bg-teal-500/30">
      {/* Sidebar - Upscayl Style */}
      <aside className="w-80 flex-shrink-0 bg-[#1f2937] border-r border-gray-800 flex flex-col h-full z-20 shadow-2xl">
        {/* Logo Area */}
        <div className="h-20 flex items-center px-6 border-b border-gray-800 bg-[#1f2937]">
           <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center shadow-lg shadow-teal-500/20 mr-3">
              <Terminal className="w-5 h-5 text-white" />
           </div>
           <div>
             <h1 className="text-xl font-bold text-white tracking-tight leading-none">Upscayl<span className="text-teal-400">Clone</span></h1>
             <span className="text-[10px] text-gray-500 font-mono tracking-wider">LOCAL ENHANCER</span>
           </div>
        </div>

        {/* Scrollable Controls */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
           <Controls 
             resolution={resolution} 
             setResolution={setResolution}
             aspectRatio={aspectRatio}
             setAspectRatio={setAspectRatio}
             disabled={isProcessing}
             onUpload={handleUpload}
             originalImage={originalImage}
             onGenerate={handleGenerate}
             isProcessing={isProcessing}
             hasResult={!!generatedImage}
             onClear={handleClear}
           />
        </div>

        {/* Footer Info */}
        <div className="p-4 border-t border-gray-800 bg-[#1f2937] text-xs text-gray-500 text-center">
          Version 2.5 (Print Ready) <br/> No Cloud Upload
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 relative flex flex-col h-full bg-[#0b0f19] overflow-hidden">
        {/* Top Bar for Status */}
        {error && (
            <div className="absolute top-6 left-1/2 -translate-x-1/2 z-50 bg-red-500/90 text-white px-6 py-3 rounded-full shadow-xl flex items-center backdrop-blur-md">
                <AlertCircle className="w-5 h-5 mr-2" />
                {error}
            </div>
        )}

        {/* Workspace */}
        <div className="flex-1 w-full h-full p-6 flex items-center justify-center">
            <ImageWorkspace 
                originalImage={originalImage}
                generatedImage={generatedImage}
                onUpload={handleUpload}
                onClear={handleClear}
                isProcessing={isProcessing}
            />
        </div>
      </main>
    </div>
  );
};

export default App;