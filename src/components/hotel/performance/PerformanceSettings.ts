
export type QualityLevel = "low" | "medium" | "high" | "ultra";

export type PerformanceProfile = {
  dpr: [number, number];
  shadows: boolean;
  antialias: boolean;
  targetFPS: number;
};

export const PERFORMANCE_PROFILES: Record<
  QualityLevel,
  PerformanceProfile
> = {
  low: {
    dpr: [0.7, 1],
    shadows: false,
    antialias: false,
    targetFPS: 30,
  },
  medium: {
    dpr: [0.85, 1.25],
    shadows: true,
    antialias: false,
    targetFPS: 45,
  },
  high: {
    dpr: [1, 1.5],
    shadows: true,
    antialias: true,
    targetFPS: 60,
  },
  ultra: {
    dpr: [1, 2],
    shadows: true,
    antialias: true,
    targetFPS: 60,
  },
};

export const DEFAULT_QUALITY: QualityLevel = "medium";
