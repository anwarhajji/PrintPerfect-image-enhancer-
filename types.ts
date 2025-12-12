export enum Resolution {
  HD_1K = '1K',
  UHD_2K = '2K',
  UHD_4K = '4K',
}

export enum AspectRatio {
  SQUARE = '1:1',
  PORTRAIT_3_4 = '3:4',
  LANDSCAPE_4_3 = '4:3',
  PORTRAIT_9_16 = '9:16',
  LANDSCAPE_16_9 = '16:9',
}

export interface EnhancementConfig {
  resolution: Resolution;
  aspectRatio: AspectRatio;
  promptEnhancement: string;
}

export interface ProcessingState {
  isProcessing: boolean;
  progress: number; // 0-100 placeholder
  error?: string;
}