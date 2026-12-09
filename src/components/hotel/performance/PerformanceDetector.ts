
import {
  DEFAULT_QUALITY,
  type QualityLevel,
} from "./PerformanceSettings";

export function detectInitialQuality(): QualityLevel {
  if (typeof window === "undefined") {
    return DEFAULT_QUALITY;
  }

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    hardwareConcurrency?: number;
  };

  const memory = nav.deviceMemory ?? 4;
  const cores = nav.hardwareConcurrency ?? 4;
  const isMobile = /Android|iPhone|iPad|Mobile/i.test(
    navigator.userAgent
  );

  if (isMobile || memory <= 4 || cores <= 4) {
    return "low";
  }

  if (memory <= 8 || cores <= 6) {
    return "medium";
  }

  if (memory >= 16 && cores >= 8) {
    return "ultra";
  }

  return "high";
}
