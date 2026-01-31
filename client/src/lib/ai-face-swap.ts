import * as faceapi from 'face-api.js';
import { CanvasImageProcessor } from './canvas-utils';

export interface AIFaceSwapResult {
  processedImageUrl: string;
  confidence: number;
  detectedFaces: number;
  processingTime: number;
}

export interface FaceSwapSettings {
  blendStrength: number;
  skinToneAdjustment: boolean;
  lightingCorrection: boolean;
  edgeSmoothing: boolean;
  colorMatching: boolean;
  highDefinition: boolean;
}

export class AIFaceSwapper {
  private isInitialized = false;
  private processor: CanvasImageProcessor | null = null;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;
    
    try {
      // Load face-api.js models
      await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
      await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
      await faceapi.nets.faceRecognitionNet.loadFromUri('/models');
      await faceapi.nets.faceExpressionNet.loadFromUri('/models');
      
      this.isInitialized = true;
      console.log('AI Face Swap initialized successfully');
    } catch (error) {
      console.error('Failed to initialize AI Face Swap:', error);
      throw new Error('AI Face Swap initialization failed');
    }
  }

  async swapFaces(
    userImageUrl: string,
    celebrityImageUrl: string,
    settings: FaceSwapSettings = this.getDefaultSettings()
  ): Promise<AIFaceSwapResult> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    const startTime = Date.now();
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    
    this.processor = new CanvasImageProcessor(canvas);

    try {
      // Load and process images
      const userImg = await this.processor.loadImage(userImageUrl);
      const celebrityImg = await this.processor.loadImage(celebrityImageUrl);

      // Detect faces using AI
      const userFaces = await this.detectFaces(userImg);
      const celebrityFaces = await this.detectFaces(celebrityImg);

      if (userFaces.length === 0) {
        throw new Error('No face detected in user image');
      }

      if (celebrityFaces.length === 0) {
        throw new Error('No face detected in celebrity image');
      }

      // Perform advanced face swap
      const result = await this.performAdvancedFaceSwap(
        userImg,
        celebrityImg,
        userFaces[0],
        celebrityFaces[0],
        settings
      );

      const processingTime = Date.now() - startTime;

      return {
        processedImageUrl: result,
        confidence: Math.max(userFaces[0].detection.score, celebrityFaces[0].detection.score),
        detectedFaces: userFaces.length + celebrityFaces.length,
        processingTime
      };

    } catch (error) {
      console.error('Face swap error:', error);
      throw error;
    }
  }

  private async detectFaces(img: HTMLImageElement): Promise<any[]> {
    const detections = await faceapi
      .detectAllFaces(img, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceExpressions();

    return detections;
  }

  private async performAdvancedFaceSwap(
    userImg: HTMLImageElement,
    celebrityImg: HTMLImageElement,
    userFace: any,
    celebrityFace: any,
    settings: FaceSwapSettings
  ): Promise<string> {
    if (!this.processor) throw new Error('Processor not initialized');

    const ctx = this.processor['ctx'];
    const canvas = this.processor['canvas'];

    // Set canvas dimensions based on user image
    canvas.width = userImg.width;
    canvas.height = userImg.height;

    // Draw original user image
    ctx.drawImage(userImg, 0, 0);

    // Get face regions
    const userBox = userFace.detection.box;
    const celebrityBox = celebrityFace.detection.box;

    // Create temporary canvas for celebrity face processing
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d')!;
    
    // Set size for celebrity face extraction
    tempCanvas.width = userBox.width;
    tempCanvas.height = userBox.height;

    // Extract and scale celebrity face
    tempCtx.drawImage(
      celebrityImg,
      celebrityBox.x, celebrityBox.y, celebrityBox.width, celebrityBox.height,
      0, 0, userBox.width, userBox.height
    );

    // Apply AI-enhanced blending
    if (settings.colorMatching) {
      await this.applyColorMatching(tempCtx, ctx, userBox);
    }

    if (settings.lightingCorrection) {
      await this.applyLightingCorrection(tempCtx);
    }

    if (settings.skinToneAdjustment) {
      await this.applySkinToneAdjustment(tempCtx, ctx, userBox);
    }

    // Advanced blending with multiple composite operations
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = settings.blendStrength / 100;

    // Create clipping mask for smooth edges
    if (settings.edgeSmoothing) {
      this.createSmoothMask(ctx, userBox, userFace.landmarks);
    }

    // Draw the processed celebrity face
    ctx.drawImage(tempCanvas, userBox.x, userBox.y);

    // Reset blending
    ctx.globalAlpha = 1.0;
    ctx.globalCompositeOperation = 'source-over';

    // Apply post-processing for HD quality
    if (settings.highDefinition) {
      await this.applyHDEnhancement(ctx, canvas);
    }

    return canvas.toDataURL('image/png', 0.95);
  }

  private async applyColorMatching(
    targetCtx: CanvasRenderingContext2D,
    sourceCtx: CanvasRenderingContext2D,
    region: any
  ): Promise<void> {
    // Get color statistics from surrounding skin area
    const sourceData = sourceCtx.getImageData(region.x, region.y, region.width, region.height);
    const targetData = targetCtx.getImageData(0, 0, region.width, region.height);

    // Calculate average skin tone
    let rTotal = 0, gTotal = 0, bTotal = 0, count = 0;
    
    for (let i = 0; i < sourceData.data.length; i += 4) {
      const r = sourceData.data[i];
      const g = sourceData.data[i + 1];
      const b = sourceData.data[i + 2];
      
      // Check if pixel is skin-like
      if (this.isSkinTone(r, g, b)) {
        rTotal += r;
        gTotal += g;
        bTotal += b;
        count++;
      }
    }

    if (count > 0) {
      const avgR = rTotal / count;
      const avgG = gTotal / count;
      const avgB = bTotal / count;

      // Apply color correction to target
      for (let i = 0; i < targetData.data.length; i += 4) {
        const factor = 0.3; // Blending factor
        targetData.data[i] = targetData.data[i] * (1 - factor) + avgR * factor;
        targetData.data[i + 1] = targetData.data[i + 1] * (1 - factor) + avgG * factor;
        targetData.data[i + 2] = targetData.data[i + 2] * (1 - factor) + avgB * factor;
      }

      targetCtx.putImageData(targetData, 0, 0);
    }
  }

  private async applyLightingCorrection(ctx: CanvasRenderingContext2D): Promise<void> {
    const canvas = ctx.canvas;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    // Simple gamma correction for better lighting
    const gamma = 1.2;
    const gammaCorrection = 1 / gamma;

    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.pow(data[i] / 255, gammaCorrection) * 255;     // Red
      data[i + 1] = Math.pow(data[i + 1] / 255, gammaCorrection) * 255; // Green
      data[i + 2] = Math.pow(data[i + 2] / 255, gammaCorrection) * 255; // Blue
    }

    ctx.putImageData(imageData, 0, 0);
  }

  private async applySkinToneAdjustment(
    targetCtx: CanvasRenderingContext2D,
    sourceCtx: CanvasRenderingContext2D,
    region: any
  ): Promise<void> {
    // Advanced skin tone blending to prevent the "white face" issue
    const targetData = targetCtx.getImageData(0, 0, region.width, region.height);
    
    for (let i = 0; i < targetData.data.length; i += 4) {
      const r = targetData.data[i];
      const g = targetData.data[i + 1];
      const b = targetData.data[i + 2];
      
      if (this.isSkinTone(r, g, b)) {
        // Prevent oversaturation and whitening
        targetData.data[i] = Math.min(255, Math.max(120, r * 0.9));
        targetData.data[i + 1] = Math.min(255, Math.max(80, g * 0.95));
        targetData.data[i + 2] = Math.min(255, Math.max(60, b * 0.85));
      }
    }

    targetCtx.putImageData(targetData, 0, 0);
  }

  private createSmoothMask(ctx: CanvasRenderingContext2D, box: any, landmarks: any): void {
    // Create smooth circular mask to prevent hard edges
    ctx.save();
    ctx.beginPath();
    
    const centerX = box.x + box.width / 2;
    const centerY = box.y + box.height / 2;
    const radius = Math.min(box.width, box.height) / 2;
    
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.clip();
  }

  private async applyHDEnhancement(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement): Promise<void> {
    // Simple sharpening filter for HD enhancement
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const width = canvas.width;
    const height = canvas.height;

    // Sharpening kernel
    const kernel = [
      0, -1, 0,
      -1, 5, -1,
      0, -1, 0
    ];

    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = (y * width + x) * 4;
        
        for (let c = 0; c < 3; c++) { // RGB channels
          let sum = 0;
          for (let ky = -1; ky <= 1; ky++) {
            for (let kx = -1; kx <= 1; kx++) {
              const kidx = ((y + ky) * width + (x + kx)) * 4 + c;
              sum += data[kidx] * kernel[(ky + 1) * 3 + (kx + 1)];
            }
          }
          data[idx + c] = Math.max(0, Math.min(255, sum));
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }

  private isSkinTone(r: number, g: number, b: number): boolean {
    // Improved skin tone detection
    return (
      r > 95 && g > 40 && b > 20 &&
      r > g && r > b &&
      Math.abs(r - g) > 15 &&
      Math.max(r, g, b) - Math.min(r, g, b) > 15 &&
      r < 250 && g < 250 && b < 250 // Prevent pure white
    );
  }

  private getDefaultSettings(): FaceSwapSettings {
    return {
      blendStrength: 85,
      skinToneAdjustment: true,
      lightingCorrection: true,
      edgeSmoothing: true,
      colorMatching: true,
      highDefinition: true
    };
  }
}

export const aiChefSwapper = new AIFaceSwapper();