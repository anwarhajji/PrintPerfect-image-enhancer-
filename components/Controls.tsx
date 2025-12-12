import React from 'react';
import { Resolution, AspectRatio } from '../types';
import { Settings, Image as ImageIcon, Check, Wand2, RefreshCw, Trash2, Upload } from 'lucide-react';
import { Button } from './Button';

interface ControlsProps {
  resolution: Resolution;
  setResolution: (res: Resolution) => void;
  aspectRatio: AspectRatio;
  setAspectRatio: (ratio: AspectRatio) => void;
  disabled?: boolean;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  originalImage: string | null;
  onGenerate: () => void;
  isProcessing: boolean;
  hasResult: boolean;
  onClear: () => void;
}

const StepHeader: React.FC<{ number: number; title: string }> = ({ number, title }) => (
    <div className="flex items-center mb-4">
        <div className="w-6 h-6 rounded-full bg-teal-500 text-[#1f2937] font-bold text-xs flex items-center justify-center mr-3">
            {number}
        </div>
        <h3 className="text-sm font-bold text-gray-200 uppercase tracking-wide">{title}</h3>
    </div>
);

export const Controls: React.FC<ControlsProps> = ({
  resolution,
  setResolution,
  aspectRatio,
  setAspectRatio,
  disabled,
  onUpload,
  originalImage,
  onGenerate,
  isProcessing,
  hasResult,
  onClear
}) => {
  return (
    <div className="p-6 space-y-8">
      
      {/* STEP 1: SELECT IMAGE */}
      <div>
        <StepHeader number={1} title="Sélectionner l'image" />
        
        {!originalImage ? (
             <label className="block w-full cursor-pointer group">
                <div className="w-full h-24 border-2 border-dashed border-gray-600 rounded-xl flex flex-col items-center justify-center bg-gray-800/30 group-hover:bg-gray-800/50 group-hover:border-teal-500/50 transition-all">
                    <Upload className="w-6 h-6 text-gray-400 group-hover:text-teal-400 mb-2" />
                    <span className="text-xs text-gray-400 font-medium">Click to Upload</span>
                </div>
                <input type="file" className="hidden" onChange={onUpload} accept="image/*" />
             </label>
        ) : (
            <div className="bg-gray-800 rounded-xl p-3 border border-gray-700 flex items-center justify-between">
                <div className="flex items-center overflow-hidden">
                    <div className="w-10 h-10 bg-gray-900 rounded-lg flex-shrink-0 flex items-center justify-center mr-3 border border-gray-700">
                         <img src={originalImage} className="w-full h-full object-cover rounded-lg" alt="preview" />
                    </div>
                    <div className="min-w-0">
                         <p className="text-xs text-gray-300 font-medium truncate">Image chargée</p>
                         <p className="text-[10px] text-teal-400">Prête</p>
                    </div>
                </div>
                <button onClick={onClear} className="p-2 hover:bg-red-500/10 text-gray-500 hover:text-red-400 rounded-lg transition-colors" disabled={disabled}>
                    <Trash2 className="w-4 h-4" />
                </button>
            </div>
        )}
      </div>

      {/* STEP 2: SELECT MODEL */}
      <div className={`transition-opacity duration-300 ${!originalImage ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
        <StepHeader number={2} title="Mode Upscaling" />
        <div className="grid grid-cols-1 gap-2">
            {Object.values(Resolution).map((res) => (
                <button
                    key={res}
                    onClick={() => setResolution(res)}
                    className={`relative flex items-center px-4 py-3 rounded-xl border transition-all text-left group ${
                        resolution === res 
                        ? 'bg-teal-500/10 border-teal-500 text-teal-400' 
                        : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600'
                    }`}
                >
                    <div className={`w-4 h-4 rounded-full border mr-3 flex items-center justify-center ${resolution === res ? 'border-teal-500' : 'border-gray-500'}`}>
                        {resolution === res && <div className="w-2 h-2 rounded-full bg-teal-500" />}
                    </div>
                    <span className="text-sm font-medium">{res} Quality</span>
                    {resolution === res && <Check className="w-4 h-4 absolute right-4 text-teal-500" />}
                </button>
            ))}
        </div>
      </div>

      {/* STEP 3: SETTINGS */}
      <div className={`transition-opacity duration-300 ${!originalImage ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
        <StepHeader number={3} title="Format Sortie" />
        <div className="grid grid-cols-3 gap-2">
             {Object.entries(AspectRatio).map(([key, value]) => (
                 <button
                    key={key}
                    onClick={() => setAspectRatio(value)}
                    className={`px-2 py-2 text-xs font-medium rounded-lg border transition-all ${
                        aspectRatio === value
                        ? 'bg-teal-500 text-[#1f2937] border-teal-500'
                        : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
                    }`}
                 >
                    {value}
                 </button>
             ))}
        </div>
      </div>

      {/* STEP 4: ACTION */}
      <div className={`pt-4 border-t border-gray-800 ${!originalImage ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
         <Button 
            onClick={onGenerate}
            isLoading={isProcessing}
            className={`w-full py-4 text-lg font-bold tracking-wide uppercase shadow-xl transition-transform active:scale-95 ${
                hasResult 
                ? 'bg-gray-700 hover:bg-gray-600 text-white'
                : 'bg-teal-500 hover:bg-teal-400 text-[#1f2937] shadow-teal-500/20'
            }`}
         >
            {hasResult ? (
                <span className="flex items-center"><RefreshCw className="w-5 h-5 mr-2" /> Re-Upscayl</span>
            ) : (
                'UPSCAYL'
            )}
         </Button>
      </div>
    </div>
  );
};