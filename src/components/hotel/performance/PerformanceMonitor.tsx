
"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

export default function PerformanceMonitor() {
  const frames = useRef(0);
  const elapsed = useRef(0);
  const totalFrameTime = useRef(0);

  useFrame((_, delta) => {
    frames.current += 1;
    elapsed.current += delta;
    totalFrameTime.current += delta * 1000;

    if (elapsed.current >= 1) {
      const fps = frames.current / elapsed.current;
      const frameTime =
        totalFrameTime.current / frames.current;

      window.dispatchEvent(
        new CustomEvent("hotel-performance-stats", {
          detail: {
            fps: Math.round(fps),
            frameTime: Number(frameTime.toFixed(2)),
          },
        })
      );

      frames.current = 0;
      elapsed.current = 0;
      totalFrameTime.current = 0;
    }
  });

  return null;
}
