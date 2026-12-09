
"use client";

import { useEffect, useState } from "react";

type PerformanceStats = {
  fps: number;
  frameTime: number;
};

type CollisionStatus = {
  active: boolean;
  enabled: boolean;
};

export default function PerformanceOverlay() {
  const [stats, setStats] = useState<PerformanceStats>({
    fps: 0,
    frameTime: 0,
  });

  const [collision, setCollision] = useState<CollisionStatus>({
    active: false,
    enabled: true,
  });

  useEffect(() => {
    const handleStats = (event: Event) => {
      const customEvent =
        event as CustomEvent<PerformanceStats>;

      setStats(customEvent.detail);
    };

    const handleCollision = (event: Event) => {
      const customEvent =
        event as CustomEvent<CollisionStatus>;

      setCollision(customEvent.detail);
    };

    window.addEventListener(
      "hotel-performance-stats",
      handleStats
    );

    window.addEventListener(
      "hotel-collision-status",
      handleCollision
    );

    return () => {
      window.removeEventListener(
        "hotel-performance-stats",
        handleStats
      );

      window.removeEventListener(
        "hotel-collision-status",
        handleCollision
      );
    };
  }, []);

  return (
    <>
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

      {collision.active && (
        <div
          style={{
            position: "fixed",
            top: 16,
            right: 16,
            zIndex: 10000,
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "10px 14px",
            background: "rgba(10, 10, 10, 0.85)",
            border: "1px solid rgba(255,255,255,0.15)",
            borderRadius: 8,
            color: "#ffffff",
            fontFamily: "monospace",
            fontSize: 12,
            pointerEvents: "none",
            userSelect: "none",
          }}
        >
          <div
            style={{
              width: 7,
              height: 7,
              flexShrink: 0,
              borderRadius: "50%",
              background: collision.enabled
                ? "#9bc58e"
                : "#d6a15f",
              boxShadow: collision.enabled
                ? "0 0 8px rgba(155,197,142,0.7)"
                : "0 0 8px rgba(214,161,95,0.7)",
            }}
          />

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 4,
            }}
          >
            <div
              style={{
                fontSize: 11,
                letterSpacing: "1px",
                fontWeight: 600,
              }}
            >
              OBJECT COLLISIONS
            </div>

            <div
              style={{
                fontSize: 10,
                color: collision.enabled
                  ? "#9bc58e"
                  : "#d6a15f",
              }}
            >
              {collision.enabled ? "ENABLED" : "DISABLED"}
              {" · C TO TOGGLE"}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
