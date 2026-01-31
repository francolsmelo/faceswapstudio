import { useState, useEffect } from 'react';

export interface ThemeConfig {
  id: string;
  name: string;
  colors: {
    background: string;
    foreground: string;
    primary: string;
    secondary: string;
    accent: string;
    muted: string;
    border: string;
    card: string;
  };
  gradients: {
    primary: string;
    secondary: string;
    accent: string;
  };
  animations: {
    duration: string;
    easing: string;
  };
}

export const themes: Record<string, ThemeConfig> = {
  neon: {
    id: 'neon',
    name: 'Neon Purple',
    colors: {
      background: 'hsl(222, 84%, 5%)',
      foreground: 'hsl(210, 40%, 98%)',
      primary: 'hsl(263, 70%, 50%)',
      secondary: 'hsl(186, 100%, 41%)',
      accent: 'hsl(43, 96%, 56%)',
      muted: 'hsl(217, 32%, 17%)',
      border: 'hsl(217, 32%, 17%)',
      card: 'hsl(222, 84%, 5%)'
    },
    gradients: {
      primary: 'linear-gradient(135deg, hsl(263, 70%, 50%) 0%, hsl(262, 83%, 58%) 100%)',
      secondary: 'linear-gradient(135deg, hsl(186, 100%, 41%) 0%, hsl(186, 100%, 35%) 100%)',
      accent: 'linear-gradient(135deg, hsl(43, 96%, 56%) 0%, hsl(45, 96%, 60%) 100%)'
    },
    animations: {
      duration: '0.3s',
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
    }
  },
  cyberpunk: {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    colors: {
      background: 'hsl(240, 10%, 8%)',
      foreground: 'hsl(0, 100%, 80%)',
      primary: 'hsl(0, 100%, 50%)',
      secondary: 'hsl(120, 100%, 40%)',
      accent: 'hsl(300, 100%, 50%)',
      muted: 'hsl(240, 5%, 20%)',
      border: 'hsl(0, 100%, 30%)',
      card: 'hsl(240, 10%, 12%)'
    },
    gradients: {
      primary: 'linear-gradient(135deg, hsl(0, 100%, 50%) 0%, hsl(15, 100%, 55%) 100%)',
      secondary: 'linear-gradient(135deg, hsl(120, 100%, 40%) 0%, hsl(140, 100%, 45%) 100%)',
      accent: 'linear-gradient(135deg, hsl(300, 100%, 50%) 0%, hsl(320, 100%, 55%) 100%)'
    },
    animations: {
      duration: '0.2s',
      easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
    }
  },
  ocean: {
    id: 'ocean',
    name: 'Ocean Blue',
    colors: {
      background: 'hsl(220, 40%, 5%)',
      foreground: 'hsl(210, 40%, 98%)',
      primary: 'hsl(210, 100%, 50%)',
      secondary: 'hsl(190, 100%, 45%)',
      accent: 'hsl(160, 100%, 40%)',
      muted: 'hsl(220, 20%, 15%)',
      border: 'hsl(220, 20%, 25%)',
      card: 'hsl(220, 40%, 8%)'
    },
    gradients: {
      primary: 'linear-gradient(135deg, hsl(210, 100%, 50%) 0%, hsl(220, 100%, 55%) 100%)',
      secondary: 'linear-gradient(135deg, hsl(190, 100%, 45%) 0%, hsl(200, 100%, 50%) 100%)',
      accent: 'linear-gradient(135deg, hsl(160, 100%, 40%) 0%, hsl(170, 100%, 45%) 100%)'
    },
    animations: {
      duration: '0.4s',
      easing: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)'
    }
  },
  sunset: {
    id: 'sunset',
    name: 'Sunset',
    colors: {
      background: 'hsl(20, 30%, 8%)',
      foreground: 'hsl(30, 40%, 95%)',
      primary: 'hsl(15, 100%, 55%)',
      secondary: 'hsl(45, 100%, 50%)',
      accent: 'hsl(300, 80%, 60%)',
      muted: 'hsl(20, 20%, 18%)',
      border: 'hsl(20, 20%, 25%)',
      card: 'hsl(20, 30%, 12%)'
    },
    gradients: {
      primary: 'linear-gradient(135deg, hsl(15, 100%, 55%) 0%, hsl(25, 100%, 60%) 100%)',
      secondary: 'linear-gradient(135deg, hsl(45, 100%, 50%) 0%, hsl(55, 100%, 55%) 100%)',
      accent: 'linear-gradient(135deg, hsl(300, 80%, 60%) 0%, hsl(320, 80%, 65%) 100%)'
    },
    animations: {
      duration: '0.35s',
      easing: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)'
    }
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald',
    colors: {
      background: 'hsl(150, 20%, 6%)',
      foreground: 'hsl(150, 30%, 95%)',
      primary: 'hsl(150, 100%, 40%)',
      secondary: 'hsl(120, 100%, 35%)',
      accent: 'hsl(180, 100%, 45%)',
      muted: 'hsl(150, 15%, 15%)',
      border: 'hsl(150, 15%, 22%)',
      card: 'hsl(150, 20%, 9%)'
    },
    gradients: {
      primary: 'linear-gradient(135deg, hsl(150, 100%, 40%) 0%, hsl(160, 100%, 45%) 100%)',
      secondary: 'linear-gradient(135deg, hsl(120, 100%, 35%) 0%, hsl(140, 100%, 40%) 100%)',
      accent: 'linear-gradient(135deg, hsl(180, 100%, 45%) 0%, hsl(190, 100%, 50%) 100%)'
    },
    animations: {
      duration: '0.25s',
      easing: 'cubic-bezier(0.645, 0.045, 0.355, 1)'
    }
  }
};

export class ThemeManager {
  private currentTheme: string = 'neon';
  private transitionDuration = 300;

  constructor() {
    this.loadSavedTheme();
  }

  private loadSavedTheme(): void {
    const savedTheme = localStorage.getItem('faceswap-theme');
    if (savedTheme && themes[savedTheme]) {
      this.currentTheme = savedTheme;
    }
    this.applyTheme(this.currentTheme);
  }

  setTheme(themeId: string): void {
    if (!themes[themeId]) {
      console.warn(`Theme '${themeId}' not found`);
      return;
    }

    this.currentTheme = themeId;
    localStorage.setItem('faceswap-theme', themeId);
    this.applyTheme(themeId);
  }

  getCurrentTheme(): ThemeConfig {
    return themes[this.currentTheme];
  }

  getAllThemes(): ThemeConfig[] {
    return Object.values(themes);
  }

  private applyTheme(themeId: string): void {
    const theme = themes[themeId];
    if (!theme) return;

    const root = document.documentElement;
    
    // Add transition for smooth theme changes
    root.style.transition = `all ${this.transitionDuration}ms ${theme.animations.easing}`;

    // Apply color variables
    Object.entries(theme.colors).forEach(([key, value]) => {
      root.style.setProperty(`--${key}`, value);
    });

    // Apply gradient variables
    Object.entries(theme.gradients).forEach(([key, value]) => {
      root.style.setProperty(`--gradient-${key}`, value);
    });

    // Apply animation variables
    root.style.setProperty('--animation-duration', theme.animations.duration);
    root.style.setProperty('--animation-easing', theme.animations.easing);

    // Remove transition after theme is applied
    setTimeout(() => {
      root.style.transition = '';
    }, this.transitionDuration);
  }

  previewTheme(themeId: string, duration: number = 2000): void {
    const originalTheme = this.currentTheme;
    this.applyTheme(themeId);
    
    setTimeout(() => {
      this.applyTheme(originalTheme);
    }, duration);
  }

  createCustomTheme(config: Partial<ThemeConfig> & { id: string; name: string }): void {
    const baseTheme = themes.neon;
    const customTheme: ThemeConfig = {
      ...baseTheme,
      ...config,
      colors: { ...baseTheme.colors, ...config.colors },
      gradients: { ...baseTheme.gradients, ...config.gradients },
      animations: { ...baseTheme.animations, ...config.animations }
    };

    themes[config.id] = customTheme;
    localStorage.setItem(`custom-theme-${config.id}`, JSON.stringify(customTheme));
  }
}

export function useTheme() {
  const [themeManager] = useState(() => new ThemeManager());
  const [currentTheme, setCurrentTheme] = useState(themeManager.getCurrentTheme());

  const changeTheme = (themeId: string) => {
    themeManager.setTheme(themeId);
    setCurrentTheme(themeManager.getCurrentTheme());
  };

  const previewTheme = (themeId: string, duration?: number) => {
    themeManager.previewTheme(themeId, duration);
  };

  return {
    currentTheme,
    allThemes: themeManager.getAllThemes(),
    changeTheme,
    previewTheme,
    createCustomTheme: themeManager.createCustomTheme.bind(themeManager)
  };
}

export const themeManager = new ThemeManager();