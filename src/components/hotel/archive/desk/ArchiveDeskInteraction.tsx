
"use client";

import { useEffect, useRef, useState } from "react";
import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export default function ArchiveDeskInteraction() {
  const { camera } = useThree();
  const [isNear, setIsNear] = useState(false);
  const isNearRef = useRef(false);
  const cameraWorldPosition = useRef(new THREE.Vector3());

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "KeyE" || event.repeat) return;
      if (!isNearRef.current) return;

      window.dispatchEvent(
        new CustomEvent("archive-desk-interact")
      );
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useFrame(() => {
    camera.getWorldPosition(cameraWorldPosition.current);

    const distance = Math.sqrt(
      cameraWorldPosition.current.x ** 2 +
      (cameraWorldPosition.current.z + 25) ** 2
    );

    const near = distance < 2;

    if (near !== isNearRef.current) {
      isNearRef.current = near;
      setIsNear(near);
    }
  });

  if (!isNear) return null;

  return (
    <Html
      position={[0, 2.1, 0]}
      center
      distanceFactor={6}
      style={{
        pointerEvents: "none",
        color: "#eee5d7",
        background: "rgba(12, 10, 9, 0.94)",
        padding: "9px 15px",
        border: "1px solid rgba(193, 154, 92, 0.8)",
        whiteSpace: "nowrap",
        fontSize: "12px",
        letterSpacing: "1.5px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      PRESS E TO INTERACT
    </Html>
  );
}
