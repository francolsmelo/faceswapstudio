import { CanvasImageProcessor } from './canvas-utils';

export interface EnhancementFilter {
  id: string;
  name: string;
  description: string;
  category: 'beauty' | 'artistic' | 'color' | 'sharpness';
  intensity: number;
  preview?: string;
}

export interface EnhancementResult {
  enhancedImageUrl: string;
  appliedFilters: string[];
  processingTime: number;
  quality: 'standard' | 'hd' | '4k';
}

export class ImageEnhancer {
  private processor: CanvasImageProcessor | null = null;
  private filters: Map<string, EnhancementFilter> = new Map();

  constructor() {
    this.initializeFilters();
  }

  private initializeFilters(): void {
    const filters: EnhancementFilter[] = [
      {
        id: 'skin_smooth',
        name: 'Skin Smoothing',
        description: 'Reduces skin imperfections and creates smoother texture',
        category: 'beauty',
        intensity: 75
      },
      {
        id: 'eye_enhance',
        name: 'Eye Enhancement',
        description: 'Brightens eyes and enhances their natural color',
        category: 'beauty',
        intensity: 60
      },
      {
        id: 'teeth_whiten',
        name: 'Teeth Whitening',
        description: 'Natural teeth whitening effect',
        category: 'beauty',
        intensity: 50
      },
      {
        id: 'color_vibrant',
        name: 'Vibrant Colors',
        description: 'Enhances color saturation and vibrancy',
        category: 'color',
        intensity: 40
      },
      {
        id: 'contrast_boost',
        name: 'Contrast Boost',
        description: 'Improves image contrast and depth',
        category: 'color',
        intensity: 55
      },
      {
        id: 'sharpen_details',
        name: 'Detail Sharpening',
        description: 'Enhances fine details and texture clarity',
        category: 'sharpness',
        intensity: 70
      },
      {
        id: 'cinematic',
        name: 'Cinematic Look',
        description: 'Professional film-like color grading',
        category: 'artistic',
        intensity: 65
      },
      {
        id: 'warm_glow',
        name: 'Warm Glow',
        description: 'Adds a subtle warm lighting effect',
        category: 'artistic',
        intensity: 45
      },
      {
        id: 'cool_tone',
        name: 'Cool Tones',
        description: 'Modern cool-toned color palette',
        category: 'artistic',
        intensity: 50
      },
      {
        id: 'vintage',
        name: 'Vintage Film',
        description: 'Classic film photography aesthetic',
        category: 'artistic',
        intensity: 60
      }
    ];

    filters.forEach(filter => this.filters.set(filter.id, filter));
  }

  async enhanceImage(
    imageUrl: string,
    selectedFilters: string[] = ['skin_smooth', 'eye_enhance', 'sharpen_details'],
    quality: 'standard' | 'hd' | '4k' = 'hd'
  ): Promise<EnhancementResult> {
    const startTime = Date.now();
    
    // Set canvas dimensions based on quality
    const dimensions = this.getQualityDimensions(quality);
    const canvas = document.createElement('canvas');
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;

    this.processor = new CanvasImageProcessor(canvas);

    try {
      // Load the source image
      const img = await this.processor.loadImage(imageUrl);
      
      // Scale image to canvas
      this.processor.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      // Apply selected filters in order
      for (const filterId of selectedFilters) {
        const filter = this.filters.get(filterId);
        if (filter) {
          await this.applyFilter(filter);
        }
      }

      const processingTime = Date.now() - startTime;
      
      return {
        enhancedImageUrl: this.processor.toDataURL('image/png', 0.95),
        appliedFilters: selectedFilters,
        processingTime,
        quality
      };

    } catch (error) {
      console.error('Image enhancement failed:', error);
      throw new Error('Failed to enhance image');
    }
  }

  private getQualityDimensions(quality: string): { width: number; height: number } {
    switch (quality) {
      case '4k':
        return { width: 2160, height: 2160 };
      case 'hd':
        return { width: 1080, height: 1080 };
      default:
        return { width: 720, height: 720 };
    }
  }

  private async applyFilter(filter: EnhancementFilter): Promise<void> {
    if (!this.processor) return;

    const ctx = this.processor['ctx'];
    const canvas = this.processor['canvas'];
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    switch (filter.id) {
      case 'skin_smooth':
        this.applySkinSmoothing(data, canvas.width, canvas.height, filter.intensity);
        break;
      case 'eye_enhance':
        this.applyEyeEnhancement(data, canvas.width, canvas.height, filter.intensity);
        break;
      case 'teeth_whiten':
        this.applyTeethWhitening(data, canvas.width, canvas.height, filter.intensity);
        break;
      case 'color_vibrant':
        this.applyColorVibrance(data, filter.intensity);
        break;
      case 'contrast_boost':
        this.applyContrastBoost(data, filter.intensity);
        break;
      case 'sharpen_details':
        this.applySharpeningFilter(data, canvas.width, canvas.height, filter.intensity);
        break;
      case 'cinematic':
        this.applyCinematicGrading(data, filter.intensity);
        break;
      case 'warm_glow':
        this.applyWarmGlow(data, filter.intensity);
        break;
      case 'cool_tone':
        this.applyCoolTones(data, filter.intensity);
        break;
      case 'vintage':
        this.applyVintageEffect(data, filter.intensity);
        break;
    }

    ctx.putImageData(imageData, 0, 0);
  }

  private applySkinSmoothing(data: Uint8ClampedArray, width: number, height: number, intensity: number): void {
    const factor = intensity / 100;
    
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      
      // Detect skin-like pixels
      if (this.isSkinTone(r, g, b)) {
        // Apply Gaussian-like smoothing
        const smoothR = this.smoothPixel(data, i, width, height, 0) * factor + r * (1 - factor);
        const smoothG = this.smoothPixel(data, i, width, height, 1) * factor + g * (1 - factor);
        const smoothB = this.smoothPixel(data, i, width, height, 2) * factor + b * (1 - factor);
        
        data[i] = Math.min(255, Math.max(0, smoothR));
        data[i + 1] = Math.min(255, Math.max(0, smoothG));
        data[i + 2] = Math.min(255, Math.max(0, smoothB));
      }
    }
  }

  private applyEyeEnhancement(data: Uint8ClampedArray, width: number, height: number, intensity: number): void {
    const factor = intensity / 100;
    
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      
      // Enhance darker areas that might be eyes
      if (r < 100 && g < 100 && b < 100) {
        // Enhance contrast and saturation
        data[i] = Math.min(255, r * (1 + factor * 0.3));
        data[i + 1] = Math.min(255, g * (1 + factor * 0.3));
        data[i + 2] = Math.min(255, b * (1 + factor * 0.4));
      }
    }
  }

  private applyTeethWhitening(data: Uint8ClampedArray, width: number, height: number, intensity: number): void {
    const factor = intensity / 100;
    
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      
      // Detect teeth-like colors (light, slightly yellow/white)
      if (r > 180 && g > 170 && b > 160 && Math.abs(r - g) < 30) {
        // Whiten by reducing yellow tones
        data[i] = Math.min(255, r + factor * 10);
        data[i + 1] = Math.min(255, g + factor * 15);
        data[i + 2] = Math.min(255, b + factor * 20);
      }
    }
  }

  private applyColorVibrance(data: Uint8ClampedArray, intensity: number): void {
    const factor = intensity / 100;
    
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      
      // Calculate current saturation
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const saturation = max === 0 ? 0 : (max - min) / max;
      
      // Apply vibrance (non-linear saturation boost)
      const boost = factor * (1 - saturation) * 0.5;
      
      data[i] = Math.min(255, r + (r - 128) * boost);
      data[i + 1] = Math.min(255, g + (g - 128) * boost);
      data[i + 2] = Math.min(255, b + (b - 128) * boost);
    }
  }

  private applyContrastBoost(data: Uint8ClampedArray, intensity: number): void {
    const factor = intensity / 100;
    const contrast = factor * 0.5 + 1;
    
    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.min(255, Math.max(0, (data[i] - 128) * contrast + 128));
      data[i + 1] = Math.min(255, Math.max(0, (data[i + 1] - 128) * contrast + 128));
      data[i + 2] = Math.min(255, Math.max(0, (data[i + 2] - 128) * contrast + 128));
    }
  }

  private applySharpeningFilter(data: Uint8ClampedArray, width: number, height: number, intensity: number): void {
    const factor = intensity / 100;
    const kernel = [
      0, -factor, 0,
      -factor, 1 + 4 * factor, -factor,
      0, -factor, 0
    ];

    const output = new Uint8ClampedArray(data);
    
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        for (let c = 0; c < 3; c++) {
          let sum = 0;
          for (let ky = -1; ky <= 1; ky++) {
            for (let kx = -1; kx <= 1; kx++) {
              const idx = ((y + ky) * width + (x + kx)) * 4 + c;
              sum += data[idx] * kernel[(ky + 1) * 3 + (kx + 1)];
            }
          }
          const outputIdx = (y * width + x) * 4 + c;
          output[outputIdx] = Math.min(255, Math.max(0, sum));
        }
      }
    }
    
    data.set(output);
  }

  private applyCinematicGrading(data: Uint8ClampedArray, intensity: number): void {
    const factor = intensity / 100;
    
    for (let i = 0; i < data.length; i += 4) {
      // Orange and teal color grading
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      
      // Enhance oranges in highlights
      if (r > 128) {
        data[i] = Math.min(255, r + factor * 20);
        data[i + 1] = Math.min(255, g + factor * 10);
      }
      
      // Enhance teals in shadows
      if (b > r && b > g && r < 128) {
        data[i + 1] = Math.min(255, g + factor * 15);
        data[i + 2] = Math.min(255, b + factor * 25);
      }
    }
  }

  private applyWarmGlow(data: Uint8ClampedArray, intensity: number): void {
    const factor = intensity / 100;
    
    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.min(255, data[i] + factor * 15);     // Add red
      data[i + 1] = Math.min(255, data[i + 1] + factor * 8);  // Add green
      data[i + 2] = Math.max(0, data[i + 2] - factor * 5);    // Reduce blue
    }
  }

  private applyCoolTones(data: Uint8ClampedArray, intensity: number): void {
    const factor = intensity / 100;
    
    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.max(0, data[i] - factor * 10);      // Reduce red
      data[i + 1] = Math.min(255, data[i + 1] + factor * 5);  // Add green
      data[i + 2] = Math.min(255, data[i + 2] + factor * 20); // Add blue
    }
  }

  private applyVintageEffect(data: Uint8ClampedArray, intensity: number): void {
    const factor = intensity / 100;
    
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      
      // Vintage sepia-like effect
      const newR = r * 0.393 + g * 0.769 + b * 0.189;
      const newG = r * 0.349 + g * 0.686 + b * 0.168;
      const newB = r * 0.272 + g * 0.534 + b * 0.131;
      
      data[i] = Math.min(255, r * (1 - factor) + newR * factor);
      data[i + 1] = Math.min(255, g * (1 - factor) + newG * factor);
      data[i + 2] = Math.min(255, b * (1 - factor) + newB * factor);
    }
  }

  private smoothPixel(data: Uint8ClampedArray, index: number, width: number, height: number, channel: number): number {
    // Simple 3x3 box blur for smoothing
    const x = (index / 4) % width;
    const y = Math.floor((index / 4) / width);
    
    let sum = 0;
    let count = 0;
    
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        
        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
          const idx = (ny * width + nx) * 4 + channel;
          sum += data[idx];
          count++;
        }
      }
    }
    
    return count > 0 ? sum / count : data[index + channel];
  }

  private isSkinTone(r: number, g: number, b: number): boolean {
    return (
      r > 95 && g > 40 && b > 20 &&
      r > g && r > b &&
      Math.abs(r - g) > 15 &&
      Math.max(r, g, b) - Math.min(r, g, b) > 15
    );
  }

  getAvailableFilters(): EnhancementFilter[] {
    return Array.from(this.filters.values());
  }

  getFiltersByCategory(category: string): EnhancementFilter[] {
    return Array.from(this.filters.values()).filter(filter => filter.category === category);
  }
}

export const imageEnhancer = new ImageEnhancer();