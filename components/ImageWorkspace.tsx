import React, { useState, useRef, useEffect } from 'react';
import { Upload, Download, Image as ImageIcon, MoveHorizontal, Info } from 'lucide-react';
import { Button } from './Button';

interface ImageWorkspaceProps {
  originalImage: string | null;
  generatedImage: string | null;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClear: () => void;
  isProcessing: boolean;
}

const ImageInfoPill: React.FC<{ label: string; value: string }> = ({ label, value }) => (
    <div className="flex flex-col px-3 py-1 bg-black/60 rounded-lg border border-white/10 backdrop-blur-md">
        <span className="text-[10px] text-gray-400 uppercase tracking-wider">{label}</span>
        <span className="text-xs font-mono text-white">{value}</span>
    </div>
);

export const ImageWorkspace: React.FC<ImageWorkspaceProps> = ({
  originalImage,
  generatedImage,
  onUpload,
  isProcessing
}) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [imgDims, setImgDims] = useState<{w: number, h: number} | null>(null);

  useEffect(() => {
    if (generatedImage) {
        const i = new Image();
        i.onload = () => setImgDims({ w: i.width, h: i.height });
        i.src = generatedImage;
        setSliderPosition(50); // Reset slider on new generation
    }
  }, [generatedImage]);

  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `Upscayl_Print_${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current) return;
    
    // Auto-move if dragging OR just hovering (Upscayl style often follows mouse)
    // But let's stick to drag or click for better mobile support, or hover if desired.
    // For this implementation, let's allow click/drag to set position.
    
    const rect = containerRef.current.getBoundingClientRect();
    let clientX;
    
    if ('touches' in e) {
        clientX = e.touches[0].clientX;
    } else {
        clientX = (e as React.MouseEvent).clientX;
        // Only move on hover if we want that behavior. Let's require click-drag for precision.
        if (!isDragging) return; 
    }

    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percentage = (x / rect.width) * 100;
    setSliderPosition(percentage);
  };

  const handleMouseDown = () => setIsDragging(true);
  const handleMouseUp = () => setIsDragging(false);

  // NO IMAGE STATE
  if (!originalImage) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center border-2 border-dashed border-gray-700 rounded-3xl bg-[#111827]/50 p-10 group transition-all hover:border-teal-500/50">
        <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center mb-6 shadow-2xl group-hover:scale-110 transition-transform duration-300 ring-4 ring-gray-800 group-hover:ring-teal-500/20">
            <ImageIcon className="w-10 h-10 text-gray-500 group-hover:text-teal-400 transition-colors" />
        </div>
        <h2 className="text-3xl font-bold text-gray-200 mb-3 text-center">Drag & Drop Image</h2>
        <p className="text-gray-500 text-center max-w-sm mb-8">
          Support JPG, PNG. Images will be processed locally in your browser.
        </p>
        <label className="relative cursor-pointer">
          <Button 
            className="px-8 py-3 bg-teal-500 hover:bg-teal-400 text-gray-900 font-bold"
            onClick={() => document.getElementById('workspace-upload')?.click()}
          >
            SELECT IMAGE
          </Button>
          <input
            id="workspace-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={onUpload}
          />
        </label>
      </div>
    );
  }

  // HAS IMAGE (PREVIEW OR RESULT)
  return (
    <div className="relative w-full h-full flex flex-col">
      {/* Top Toolbar */}
      <div className="absolute top-0 left-0 right-0 z-20 flex justify-between items-start p-4 pointer-events-none">
         <div className="pointer-events-auto">
             {/* Left side pills if needed */}
         </div>
         <div className="flex gap-2 pointer-events-auto">
             {generatedImage && (
                 <Button onClick={handleDownload} className="bg-teal-500 hover:bg-teal-400 text-gray-900 shadow-xl font-bold text-sm py-2">
                    <Download className="w-4 h-4 mr-2" /> SAVE IMAGE
                 </Button>
             )}
         </div>
      </div>

      {/* Main Viewport */}
      <div 
        ref={containerRef}
        className="flex-1 relative w-full h-full bg-[#050505] rounded-xl overflow-hidden shadow-2xl border border-gray-800 select-none cursor-ew-resize touch-none"
        onMouseMove={handleMouseMove}
        onTouchMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
         {/* Checkerboard Background */}
         <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:20px_20px]"></div>

         {/* LAYER 1: ORIGINAL (Or Before) */}
         {/* We center the image using flex. Object-contain ensures it fits. */}
         <div className="absolute inset-0 flex items-center justify-center p-4">
             <img 
                src={originalImage} 
                alt="Original" 
                className="max-w-full max-h-full object-contain pointer-events-none"
                style={{ opacity: 0.5, filter: 'grayscale(100%) blur(1px)' }} // Dim original slightly to make "After" pop
             />
             <div className="absolute top-1/2 left-10 text-white font-bold text-4xl opacity-10 -translate-y-1/2 pointer-events-none">ORIGINAL</div>
         </div>

         {/* LAYER 2: GENERATED (Masked) */}
         {generatedImage ? (
             <div 
                className="absolute inset-0 flex items-center justify-center p-4 bg-[#050505]"
                style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}
             >
                  {/* Replicate exact positioning of Layer 1 for perfect overlap */}
                  <img 
                    src={generatedImage} 
                    alt="Upscaled" 
                    className="max-w-full max-h-full object-contain pointer-events-none"
                  />
                  <div className="absolute top-1/2 right-10 text-teal-500 font-bold text-4xl opacity-20 -translate-y-1/2 pointer-events-none">UPSCAYL</div>
             </div>
         ) : (
            // While processing or not generated yet, show original fully in this layer too so it looks normal
            // Or show processing state
             <div className="absolute inset-0 flex items-center justify-center p-4 bg-[#050505]" style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}>
                <img 
                    src={originalImage} 
                    alt="Original Full" 
                    className="max-w-full max-h-full object-contain pointer-events-none"
                />
             </div>
         )}

         {/* Processing Overlay */}
         {isProcessing && (
            <div className="absolute inset-0 z-30 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center">
                 <div className="relative">
                    <div className="w-20 h-20 border-4 border-gray-700 rounded-full"></div>
                    <div className="w-20 h-20 border-4 border-t-teal-500 rounded-full animate-spin absolute inset-0"></div>
                 </div>
                 <div className="mt-6 font-mono text-teal-400 animate-pulse">UPSCALING...</div>
            </div>
         )}

         {/* SLIDER HANDLE */}
         <div 
            className="absolute top-0 bottom-0 w-1 bg-teal-500 shadow-[0_0_15px_rgba(20,184,166,0.5)] z-10 cursor-ew-resize flex items-center justify-center"
            style={{ left: `${sliderPosition}%` }}
         >
             <div className="w-8 h-8 bg-teal-500 rounded-full shadow-lg flex items-center justify-center border-2 border-white">
                 <MoveHorizontal className="w-4 h-4 text-[#1f2937]" />
             </div>
         </div>

         {/* Bottom Labels */}
         <div className="absolute bottom-6 left-6 z-20 pointer-events-none">
             <div className="bg-black/50 backdrop-blur px-3 py-1 rounded text-xs font-bold text-gray-400 border border-white/10">ORIGINAL</div>
         </div>
         <div className="absolute bottom-6 right-6 z-20 pointer-events-none">
             <div className="bg-teal-500/90 backdrop-blur px-3 py-1 rounded text-xs font-bold text-gray-900 shadow-lg">UPSCALED</div>
         </div>

         {/* Dimensions Info */}
         {generatedImage && imgDims && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
                <ImageInfoPill label="Resolution" value={`${imgDims.w} x ${imgDims.h}`} />
                <ImageInfoPill label="Format" value="PNG" />
            </div>
         )}

      </div>
    </div>
  );
};