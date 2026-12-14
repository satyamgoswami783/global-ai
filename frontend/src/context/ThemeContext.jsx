import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

const ThemeContext = createContext();

export const ACCENT_THEMES = {
  seagreen: {
    id: 'seagreen',
    label: 'Sea Green',
    description: 'Default professional healthcare theme',
    primary: '#2E8B57',
    hover: '#247147',
    softBg: '#F4F9F6',
    border: '#CDE2DA',
  },
  cherry: {
    id: 'cherry',
    label: 'Cherry Red',
    description: 'Premium red healthcare theme',
    primary: '#DC2626',
    hover: '#B91C1C',
    softBg: '#FEF2F2',
    border: '#FECACA',
  },
  maroon: {
    id: 'maroon',
    label: 'Maroon',
    description: 'Elegant dark red theme',
    primary: '#800020',
    hover: '#5E0017',
    softBg: '#FDF2F4',
    border: '#F5C2CC',
  },
  pink: {
    id: 'pink',
    label: 'Pink',
    description: 'Modern pink healthcare theme',
    primary: '#D81B60',
    hover: '#B0144D',
    softBg: '#FDF2F8',
    border: '#FBCFE8',
  },
  lilac: {
    id: 'lilac',
    label: 'Lilac',
    description: 'Soft purple healthcare theme',
    primary: '#8B5CF6',
    hover: '#7C3AED',
    softBg: '#F5F3FF',
    border: '#DDD6FE',
  },
};

export function ThemeProvider({ children }) {
  const [accentTheme, setAccentTheme] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('globalhealth_accent_theme');
        if (saved && ACCENT_THEMES[saved]) return saved;
      }
    } catch {
      // Fallback
    }
    return 'seagreen';
  });
  // Default strictly to cohesive, premium healthcare light theme
  const [theme, setTheme] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('globalhealth_theme');
        if (saved === 'light') return 'light';
      }
    } catch (e) {
      // Fallback
    }
    return 'light';
  });

  const [transitionState, setTransitionState] = useState({
    active: false,
    x: 0,
    y: 0,
    targetTheme: 'dark',
    radius: 0,
    maxRadius: 1200,
    opacity: 1
  });

  const animRef = useRef(null);
  const isDark = theme === 'dark';

  // Apply 'dark' class on document.documentElement AND document.body
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;

    if (theme === 'dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
      root.style.colorScheme = 'dark';
      if (body) {
        body.classList.add('dark');
        body.style.backgroundColor = '#080D1A';
        body.style.color = '#F1F5F9';
      }
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
      root.style.colorScheme = 'light';
      if (body) {
        body.classList.remove('dark');
        body.style.backgroundColor = '#F8FAF9';
        body.style.color = '#0F172A';
      }
    }

    try {
      localStorage.setItem('globalhealth_theme', theme);
    } catch (e) {
      // ignore
    }
  }, [theme]);

  // Bulletproof theme toggle with organic ink bleed animation
  const toggleTheme = (coords) => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';

    // 1. Immediately update theme state - NEVER stalls or fails!
    setTheme(nextTheme);

    // 2. Compute animation coordinates
    const clickX = coords?.x && coords.x > 0 ? coords.x : (window.innerWidth - 70);
    const clickY = coords?.y && coords.y > 0 ? coords.y : 50;

    const maxRadius = Math.hypot(
      Math.max(clickX, window.innerWidth - clickX),
      Math.max(clickY, window.innerHeight - clickY)
    ) * 1.35;

    // Cancel any previous in-flight animation
    if (animRef.current) cancelAnimationFrame(animRef.current);

    setTransitionState({
      active: true,
      x: clickX,
      y: clickY,
      targetTheme: nextTheme,
      radius: 0,
      maxRadius,
      opacity: 1
    });

    const startTime = performance.now();
    const duration = 750; // 750ms cinematic organic sweep

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Fluid expansion easing: cubic-bezier(0.16, 1, 0.3, 1)
      const easeProgress = 1 - Math.pow(1 - progress, 3.2);
      const currentRadius = easeProgress * maxRadius;

      // Smooth fade-out at end of sweep
      let currentOpacity = 1;
      if (progress > 0.8) {
        currentOpacity = 1 - (progress - 0.8) / 0.2;
      }

      setTransitionState(prev => ({
        ...prev,
        radius: currentRadius,
        opacity: currentOpacity
      }));

      if (progress < 1) {
        animRef.current = requestAnimationFrame(animate);
      } else {
        setTransitionState(prev => ({ ...prev, active: false }));
      }
    };

    animRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    const root = document.documentElement;
    const active = ACCENT_THEMES[accentTheme] || ACCENT_THEMES.seagreen;
    root.setAttribute('data-accent', active.id);
    root.style.setProperty('--theme-primary', active.primary);
    root.style.setProperty('--theme-primary-hover', active.hover);
    root.style.setProperty('--theme-soft-bg', active.softBg);
    root.style.setProperty('--theme-border', active.border);
    try {
      localStorage.setItem('globalhealth_accent_theme', active.id);
    } catch {
      // ignore
    }
  }, [accentTheme]);

  useEffect(() => {
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme, accentTheme, setAccentTheme, accentThemes: ACCENT_THEMES }}>
      {children}
      {transitionState.active && (
        <InkBleedOverlay state={transitionState} />
      )}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

/**
 * Organic Liquid Ink Bleed / Grunge Screen-Tear Overlay
 */
function InkBleedOverlay({ state }) {
  const fillColor = state.targetTheme === 'dark' ? '#080D1A' : '#F8FAF9';
  const glowColor = state.targetTheme === 'dark' ? '#0F766E' : '#059669';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[99999] pointer-events-none select-none overflow-hidden"
      style={{
        opacity: state.opacity,
        transition: 'opacity 0.08s linear'
      }}
    >
      <svg
        className="w-full h-full block"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Organic Liquid Fractal Ink Filter */}
          <filter id="liquid-ink-effect" x="-25%" y="-25%" width="150%" height="150%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.03"
              numOctaves="4"
              seed="11"
              result="turbulence"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="turbulence"
              scale="95"
              xChannelSelector="R"
              yChannelSelector="G"
              result="displaced"
            />
            <feGaussianBlur
              in="displaced"
              stdDeviation="1.2"
              result="soft"
            />
            <feComposite
              in="displaced"
              in2="soft"
              operator="over"
            />
          </filter>
        </defs>

        {/* Ambient halo ink wave */}
        <circle
          cx={state.x}
          cy={state.y}
          r={Math.max(0, state.radius * 1.04)}
          fill={glowColor}
          opacity="0.14"
          filter="url(#liquid-ink-effect)"
        />

        {/* Main Turbulent Liquid Ink Expansion */}
        <circle
          cx={state.x}
          cy={state.y}
          r={state.radius}
          fill={fillColor}
          filter="url(#liquid-ink-effect)"
        />

        {/* Dense interior core */}
        <circle
          cx={state.x}
          cy={state.y}
          r={Math.max(0, state.radius * 0.8)}
          fill={fillColor}
          opacity="0.95"
        />
      </svg>
    </div>
  );
}
