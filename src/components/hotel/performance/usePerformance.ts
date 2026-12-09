
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_QUALITY,
  PERFORMANCE_PROFILES,
  type QualityLevel,
} from "./PerformanceSettings";
import { detectInitialQuality } from "./PerformanceDetector";

export function usePerformance() {
  const [quality, setQuality] = useState<QualityLevel>(DEFAULT_QUALITY);
  const [isAuto, setIsAuto] = useState(true);

  useEffect(() => {
    setQuality(detectInitialQuality());
  }, []);

  const setManualQuality = useCallback((level: QualityLevel) => {
    setIsAuto(false);
    setQuality(level);
  }, []);

  const enableAutoQuality = useCallback(() => {
    setIsAuto(true);
    setQuality(detectInitialQuality());
  }, []);

  const profile = PERFORMANCE_PROFILES[quality];

  return {
    quality,
    profile,
    isAuto,
    setManualQuality,
    enableAutoQuality,
  };
}
