export interface FaceDetectionResult {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
}

export class CanvasImageProcessor {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Failed to get 2D context from canvas');
    }
    this.ctx = context;
  }

  async loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  drawImage(img: HTMLImageElement, x = 0, y = 0, width?: number, height?: number) {
    const w = width || img.width;
    const h = height || img.height;
    this.ctx.drawImage(img, x, y, w, h);
  }

  // Simple face detection using basic image analysis
  detectFace(imageData: ImageData): FaceDetectionResult | null {
    const { data, width, height } = imageData;
    
    // This is a very basic implementation
    // In a real application, you would use a proper face detection library
    // like face-api.js or MediaPipe
    
    let minX = width, minY = height, maxX = 0, maxY = 0;
    let facePixels = 0;
    
    // Look for skin-tone pixels (very basic approach)
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        
        // Basic skin tone detection
        if (this.isSkinTone(r, g, b)) {
          facePixels++;
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        }
      }
    }
    
    if (facePixels < 100) return null; // Not enough face pixels
    
    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
      confidence: Math.min(facePixels / 1000, 1)
    };
  }

  private isSkinTone(r: number, g: number, b: number): boolean {
    // Very basic skin tone detection
    return (
      r > 95 && g > 40 && b > 20 &&
      r > g && r > b &&
      Math.abs(r - g) > 15 &&
      Math.max(r, g, b) - Math.min(r, g, b) > 15
    );
  }

  // Basic face swapping by overlaying images
  swapFace(originalImg: HTMLImageElement, celebrityImg: HTMLImageElement, faceRegion: FaceDetectionResult): void {
    // Draw original image
    this.drawImage(originalImg);
    
    // Create a temporary canvas for the celebrity face
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d')!;
    
    tempCanvas.width = faceRegion.width;
    tempCanvas.height = faceRegion.height;
    
    // Draw celebrity image scaled to face region
    tempCtx.drawImage(
      celebrityImg,
      0, 0, celebrityImg.width, celebrityImg.height,
      0, 0, faceRegion.width, faceRegion.height
    );
    
    // Apply some blending
    this.ctx.globalAlpha = 0.8;
    this.ctx.globalCompositeOperation = 'source-over';
    
    // Draw the celebrity face over the detected face region
    this.ctx.drawImage(
      tempCanvas,
      faceRegion.x,
      faceRegion.y
    );
    
    // Reset blend mode
    this.ctx.globalAlpha = 1.0;
    this.ctx.globalCompositeOperation = 'source-over';
  }

  getImageData(): ImageData {
    return this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
  }

  toBlob(callback: BlobCallback, type = 'image/png', quality = 0.92): void {
    this.canvas.toBlob(callback, type, quality);
  }

  toDataURL(type = 'image/png', quality = 0.92): string {
    return this.canvas.toDataURL(type, quality);
  }

  clear(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  resize(width: number, height: number): void {
    this.canvas.width = width;
    this.canvas.height = height;
  }
}

export function downloadImage(canvas: HTMLCanvasElement, filename = 'faceswap.png'): void {
  canvas.toBlob((blob) => {
    if (!blob) return;
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    
    URL.revokeObjectURL(url);
  });
}
