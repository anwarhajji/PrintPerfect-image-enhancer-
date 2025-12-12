import { Resolution, AspectRatio } from "../types";

// Helper to calculate target dimensions for 300 DPI print quality
const getDimensions = (resolution: Resolution, aspectRatio: AspectRatio): { width: number, height: number } => {
  let baseSize = 3000; 
  switch (resolution) {
    case Resolution.HD_1K: baseSize = 1800; break;
    case Resolution.UHD_2K: baseSize = 3000; break;
    case Resolution.UHD_4K: baseSize = 4500; break;
  }

  const [wRatio, hRatio] = aspectRatio.split(':').map(Number);
  
  if (wRatio === hRatio) {
    return { width: baseSize, height: baseSize };
  } else if (wRatio > hRatio) {
    return { width: baseSize, height: Math.round(baseSize * (hRatio / wRatio)) };
  } else {
    return { width: Math.round(baseSize * (wRatio / hRatio)), height: baseSize };
  }
};

// Structural Sharpening (Edges only, no color shift)
const applySharpening = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  
  // Kernel: Moderate sharpening
  const kernel = [0, -1, 0, -1, 5, -1, 0, -1, 0];
  const side = 3;
  const halfSide = 1;

  const w = width;
  const h = height;
  const srcData = new Uint8ClampedArray(data);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dstOff = (y * w + x) * 4;
      let r = 0, g = 0, b = 0;

      for (let cy = 0; cy < side; cy++) {
        for (let cx = 0; cx < side; cx++) {
          const scy = y + cy - halfSide;
          const scx = x + cx - halfSide;
          if (scy >= 0 && scy < h && scx >= 0 && scx < w) {
            const srcOff = (scy * w + scx) * 4;
            const wt = kernel[cy * side + cx];
            r += srcData[srcOff] * wt;
            g += srcData[srcOff + 1] * wt;
            b += srcData[srcOff + 2] * wt;
          }
        }
      }
      data[dstOff] = r;
      data[dstOff + 1] = g;
      data[dstOff + 2] = b;
    }
  }
  ctx.putImageData(imageData, 0, 0);
};

// Helper: Stepped Scaling
// Scaling an image from 500px to 4000px in one go creates big blurry blocks.
// Scaling 500 -> 1000 -> 2000 -> 4000 creates smoother edges.
const stepScale = (
    img: HTMLImageElement | HTMLCanvasElement, 
    targetW: number, 
    targetH: number
): HTMLCanvasElement => {
    // 1. Create canvas for final result
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;

    // 2. Determine number of steps (doubling size each time)
    // We start from the original image size
    let currentW = (img instanceof HTMLImageElement) ? img.naturalWidth : img.width;
    let currentH = (img instanceof HTMLImageElement) ? img.naturalHeight : img.height;

    // If target is smaller or very close, just draw directly
    if (targetW <= currentW * 1.5) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, targetW, targetH);
        return canvas;
    }

    // 3. Perform Stepped Scaling
    // Create a temporary canvas that we will reuse/resize
    let tempCanvas = document.createElement('canvas');
    let tempCtx = tempCanvas.getContext('2d');
    if (!tempCtx) return canvas;

    // Initial draw to temp canvas
    tempCanvas.width = currentW;
    tempCanvas.height = currentH;
    tempCtx.drawImage(img, 0, 0);

    // Loop until we are close to target
    while (currentW * 2 < targetW) {
        const nextW = Math.floor(currentW * 2);
        const nextH = Math.floor(currentH * 2);
        
        const nextCanvas = document.createElement('canvas');
        nextCanvas.width = nextW;
        nextCanvas.height = nextH;
        const nextCtx = nextCanvas.getContext('2d');
        if (!nextCtx) break;

        nextCtx.imageSmoothingEnabled = true;
        nextCtx.imageSmoothingQuality = 'high';
        
        // Critical: Apply a tiny blur at each step to melt the pixels of the previous step
        // This prevents "sharp pixel blocks" from propagating up.
        // But NO CONTRAST change to preserve light.
        nextCtx.filter = 'blur(0.5px)'; 
        
        nextCtx.drawImage(tempCanvas, 0, 0, nextW, nextH);

        // Update current state
        tempCanvas = nextCanvas;
        currentW = nextW;
        currentH = nextH;
    }

    // 4. Final Draw to Target
    // Now draw from the large temp canvas to the final target
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    // One last very subtle blur to ensure smoothness before sharpening
    ctx.filter = 'blur(0.5px)';
    ctx.drawImage(tempCanvas, 0, 0, targetW, targetH);
    ctx.filter = 'none'; // Clear filter for subsequent operations

    return canvas;
};

export const enhanceImage = async (
  imageBase64: string,
  resolution: Resolution,
  aspectRatio: AspectRatio,
  userPrompt?: string
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const { width, height } = getDimensions(resolution, aspectRatio);
        
        // Use Stepped Scaling for maximum smoothness without AI hallucinations
        const processedCanvas = stepScale(img, width, height);
        const ctx = processedCanvas.getContext('2d');

        if (ctx) {
            // Apply sharpening to define edges (since we blurred slightly during steps)
            // This gives the "Clean Vector" look without changing colors.
            applySharpening(ctx, width, height);
        }

        resolve(processedCanvas.toDataURL('image/png', 1.0));
      } catch (e) {
        reject(e);
      }
    };
    img.onerror = (e) => reject(new Error("Failed to load image"));
    img.src = imageBase64;
  });
};

export const checkApiKey = async () => true;
export const selectApiKey = async () => true;