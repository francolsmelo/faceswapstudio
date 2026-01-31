export interface AnimationFrame {
  id: string;
  timestamp: number;
  transformations: {
    rotation: number;
    scale: number;
    position: { x: number; y: number };
    facial: {
      eyeMovement: { x: number; y: number };
      mouthShape: string;
      expression: string;
    };
  };
}

export interface AnimationSequence {
  id: string;
  name: string;
  type: 'dance' | 'walk' | 'gesture' | 'talk';
  duration: number;
  frames: AnimationFrame[];
  metadata: {
    celebrity: string;
    signature: boolean;
    difficulty: number;
  };
}

export class AnimationEngine {
  private animationLibrary: Map<string, AnimationSequence> = new Map();
  private isInitialized = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;
    
    try {
      await this.loadAnimationLibrary();
      this.isInitialized = true;
      console.log('Animation Engine initialized with', this.animationLibrary.size, 'animations');
    } catch (error) {
      console.error('Animation Engine initialization failed:', error);
      throw new Error('Failed to initialize animation engine');
    }
  }

  private async loadAnimationLibrary(): Promise<void> {
    // Michael Jackson signature moves
    this.animationLibrary.set('moonwalk', {
      id: 'moonwalk',
      name: 'Moonwalk',
      type: 'dance',
      duration: 3000,
      frames: this.generateMoonwalkFrames(),
      metadata: {
        celebrity: 'Michael Jackson',
        signature: true,
        difficulty: 8
      }
    });

    this.animationLibrary.set('thriller', {
      id: 'thriller',
      name: 'Thriller Dance',
      type: 'dance',
      duration: 5000,
      frames: this.generateThrillerFrames(),
      metadata: {
        celebrity: 'Michael Jackson',
        signature: true,
        difficulty: 7
      }
    });

    // Van Damme martial arts moves
    this.animationLibrary.set('split-kick', {
      id: 'split-kick',
      name: 'Split Kick',
      type: 'gesture',
      duration: 2000,
      frames: this.generateSplitKickFrames(),
      metadata: {
        celebrity: 'Jean-Claude Van Damme',
        signature: true,
        difficulty: 9
      }
    });

    // Generic animations
    this.animationLibrary.set('wave', {
      id: 'wave',
      name: 'Friendly Wave',
      type: 'gesture',
      duration: 2000,
      frames: this.generateWaveFrames(),
      metadata: {
        celebrity: 'Generic',
        signature: false,
        difficulty: 3
      }
    });

    this.animationLibrary.set('nod', {
      id: 'nod',
      name: 'Head Nod',
      type: 'gesture',
      duration: 1500,
      frames: this.generateNodFrames(),
      metadata: {
        celebrity: 'Generic',
        signature: false,
        difficulty: 2
      }
    });

    this.animationLibrary.set('walk-confident', {
      id: 'walk-confident',
      name: 'Confident Walk',
      type: 'walk',
      duration: 4000,
      frames: this.generateConfidentWalkFrames(),
      metadata: {
        celebrity: 'Generic',
        signature: false,
        difficulty: 4
      }
    });
  }

  async applyAnimation(
    imageUrl: string,
    animationId: string,
    settings: {
      speed: number;
      intensity: number;
      loop: boolean;
    }
  ): Promise<{
    success: boolean;
    animatedImageUrl?: string;
    downloadUrl?: string;
    error?: string;
  }> {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      const animation = this.animationLibrary.get(animationId);
      if (!animation) {
        throw new Error(`Animation '${animationId}' not found`);
      }

      // Create animated sequence
      const animatedFrames = await this.generateAnimatedFrames(
        imageUrl,
        animation,
        settings
      );

      // Convert to downloadable format
      const downloadUrl = await this.createDownloadableAnimation(animatedFrames, animation);

      return {
        success: true,
        animatedImageUrl: animatedFrames[0], // Preview frame
        downloadUrl
      };

    } catch (error) {
      console.error('Animation application failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Animation processing failed'
      };
    }
  }

  private async generateAnimatedFrames(
    imageUrl: string,
    animation: AnimationSequence,
    settings: { speed: number; intensity: number; loop: boolean }
  ): Promise<string[]> {
    const frames: string[] = [];
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    
    canvas.width = 512;
    canvas.height = 512;

    // Load base image
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = imageUrl;
    });

    // Generate frames
    for (const frame of animation.frames) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Apply transformations
      ctx.save();
      
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      
      ctx.translate(centerX, centerY);
      ctx.rotate((frame.transformations.rotation * Math.PI) / 180);
      ctx.scale(
        frame.transformations.scale * settings.intensity,
        frame.transformations.scale * settings.intensity
      );
      ctx.translate(-centerX, -centerY);
      
      // Draw image with position offset
      ctx.drawImage(
        img,
        frame.transformations.position.x * settings.intensity,
        frame.transformations.position.y * settings.intensity,
        canvas.width,
        canvas.height
      );
      
      ctx.restore();
      
      frames.push(canvas.toDataURL('image/png'));
    }

    return frames;
  }

  private async createDownloadableAnimation(
    frames: string[],
    animation: AnimationSequence
  ): Promise<string> {
    // Create a simple animated sequence by cycling through frames
    // In a real implementation, this would create an actual video or GIF
    
    // For now, return the first frame as a static image
    // The user can download individual frames or a sequence
    
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    canvas.width = 512;
    canvas.height = 512;

    // Create a collage of animation frames
    const frameSize = 128;
    const cols = 4;
    const rows = Math.ceil(frames.length / cols);

    canvas.width = cols * frameSize;
    canvas.height = rows * frameSize;

    for (let i = 0; i < frames.length; i++) {
      const img = new Image();
      await new Promise((resolve) => {
        img.onload = resolve;
        img.src = frames[i];
      });

      const col = i % cols;
      const row = Math.floor(i / cols);
      
      ctx.drawImage(
        img,
        col * frameSize,
        row * frameSize,
        frameSize,
        frameSize
      );
    }

    return canvas.toDataURL('image/png');
  }

  getAvailableAnimations(): AnimationSequence[] {
    return Array.from(this.animationLibrary.values());
  }

  getAnimationsByType(type: string): AnimationSequence[] {
    return Array.from(this.animationLibrary.values()).filter(
      (animation) => animation.type === type
    );
  }

  getAnimationsByCelebrity(celebrity: string): AnimationSequence[] {
    return Array.from(this.animationLibrary.values()).filter(
      (animation) => animation.metadata.celebrity === celebrity
    );
  }

  // Frame generation methods
  private generateMoonwalkFrames(): AnimationFrame[] {
    const frames: AnimationFrame[] = [];
    const totalFrames = 30;
    
    for (let i = 0; i < totalFrames; i++) {
      const progress = i / totalFrames;
      frames.push({
        id: `moonwalk_${i}`,
        timestamp: i * 100,
        transformations: {
          rotation: Math.sin(progress * Math.PI * 4) * 2,
          scale: 1 + Math.sin(progress * Math.PI * 2) * 0.05,
          position: {
            x: -progress * 50, // Moving backward
            y: Math.sin(progress * Math.PI * 8) * 3
          },
          facial: {
            eyeMovement: { x: 0, y: 0 },
            mouthShape: 'neutral',
            expression: 'confident'
          }
        }
      });
    }
    
    return frames;
  }

  private generateThrillerFrames(): AnimationFrame[] {
    const frames: AnimationFrame[] = [];
    const totalFrames = 50;
    
    for (let i = 0; i < totalFrames; i++) {
      const progress = i / totalFrames;
      frames.push({
        id: `thriller_${i}`,
        timestamp: i * 100,
        transformations: {
          rotation: Math.sin(progress * Math.PI * 6) * 10,
          scale: 1 + Math.cos(progress * Math.PI * 4) * 0.1,
          position: {
            x: Math.sin(progress * Math.PI * 4) * 20,
            y: Math.cos(progress * Math.PI * 3) * 10
          },
          facial: {
            eyeMovement: { x: Math.sin(progress * Math.PI * 8) * 2, y: 0 },
            mouthShape: 'open',
            expression: 'intense'
          }
        }
      });
    }
    
    return frames;
  }

  private generateSplitKickFrames(): AnimationFrame[] {
    const frames: AnimationFrame[] = [];
    const totalFrames = 20;
    
    for (let i = 0; i < totalFrames; i++) {
      const progress = i / totalFrames;
      const kickPeak = Math.sin(progress * Math.PI);
      
      frames.push({
        id: `split_kick_${i}`,
        timestamp: i * 100,
        transformations: {
          rotation: kickPeak * 15,
          scale: 1 + kickPeak * 0.2,
          position: {
            x: 0,
            y: -kickPeak * 30
          },
          facial: {
            eyeMovement: { x: 0, y: 0 },
            mouthShape: 'determined',
            expression: 'focused'
          }
        }
      });
    }
    
    return frames;
  }

  private generateWaveFrames(): AnimationFrame[] {
    const frames: AnimationFrame[] = [];
    const totalFrames = 20;
    
    for (let i = 0; i < totalFrames; i++) {
      const progress = i / totalFrames;
      const wave = Math.sin(progress * Math.PI * 2);
      
      frames.push({
        id: `wave_${i}`,
        timestamp: i * 100,
        transformations: {
          rotation: wave * 5,
          scale: 1,
          position: { x: wave * 10, y: 0 },
          facial: {
            eyeMovement: { x: 0, y: 0 },
            mouthShape: 'smile',
            expression: 'friendly'
          }
        }
      });
    }
    
    return frames;
  }

  private generateNodFrames(): AnimationFrame[] {
    const frames: AnimationFrame[] = [];
    const totalFrames = 15;
    
    for (let i = 0; i < totalFrames; i++) {
      const progress = i / totalFrames;
      const nod = Math.sin(progress * Math.PI * 3);
      
      frames.push({
        id: `nod_${i}`,
        timestamp: i * 100,
        transformations: {
          rotation: nod * 8,
          scale: 1,
          position: { x: 0, y: nod * 5 },
          facial: {
            eyeMovement: { x: 0, y: 0 },
            mouthShape: 'neutral',
            expression: 'agreeable'
          }
        }
      });
    }
    
    return frames;
  }

  private generateConfidentWalkFrames(): AnimationFrame[] {
    const frames: AnimationFrame[] = [];
    const totalFrames = 40;
    
    for (let i = 0; i < totalFrames; i++) {
      const progress = i / totalFrames;
      const step = Math.sin(progress * Math.PI * 4);
      
      frames.push({
        id: `walk_${i}`,
        timestamp: i * 100,
        transformations: {
          rotation: step * 3,
          scale: 1 + Math.abs(step) * 0.02,
          position: {
            x: progress * 100, // Moving forward
            y: Math.abs(step) * 5
          },
          facial: {
            eyeMovement: { x: 0, y: 0 },
            mouthShape: 'neutral',
            expression: 'confident'
          }
        }
      });
    }
    
    return frames;
  }
}

export const animationEngine = new AnimationEngine();