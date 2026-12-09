
"use client";

import { useEffect, useState } from "react";

type PerformanceStats = {
  fps: number;
  frameTime: number;
};

export default function PerformanceOverlay() {
  const [stats, setStats] = useState<PerformanceStats>({
    fps: 0,
    frameTime: 0,
  });

  useEffect(() => {
    const handleStats = (event: Event) => {
      const customEvent =
        event as CustomEvent<PerformanceStats>;

      setStats(customEvent.detail);
    };

    window.addEventListener(
      "hotel-performance-stats",
      handleStats
    );

    return () => {
      window.removeEventListener(
        "hotel-performance-stats",
        handleStats
      );
    };
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        top: 16,
        left: 16,
        zIndex: 10000,
        padding: "10px 14px",
        background: "rgba(10, 10, 10, 0.85)",
        border: "1px solid rgba(255,255,255,0.15)",
        borderRadius: 8,
        color: "#ffffff",
        fontFamily: "monospace",
        fontSize: 13,
        pointerEvents: "none",
      }}
    >
      <div>FPS: {stats.fps}</div>
      <div>Frame: {stats.frameTime} ms</div>
    </div>
  );
}
