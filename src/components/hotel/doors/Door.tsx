"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DOOR_CONFIG } from "./door.config";

type DoorProps = {
  position: [number, number, number];
  isOpen: boolean;
  openDirection?: 1 | -1;
  width?: number;
  height?: number;
  thickness?: number;
  color?: string;
};

export default function Door({
  position,
  isOpen,
  openDirection = 1,
  width = DOOR_CONFIG.dimensions.width,
  height = DOOR_CONFIG.dimensions.height,
  thickness = DOOR_CONFIG.dimensions.thickness,
  color = "#3b2418",
}: DoorProps) {
  const pivotRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!pivotRef.current) return;

    const targetRotation = isOpen
      ? openDirection * (Math.PI / 2)
      : 0;

    pivotRef.current.rotation.y = THREE.MathUtils.damp(
      pivotRef.current.rotation.y,
      targetRotation,
      5,
      delta
    );
  });

  return (
    <group position={position}>
      <group ref={pivotRef}>
        <mesh position={[width / 2, height / 2, 0]}>
          <boxGeometry args={[width, height, thickness]} />
          <meshStandardMaterial
            color={color}
            roughness={0.65}
            metalness={0.05}
          />
        </mesh>

        <mesh
          position={[width / 2, height / 2, thickness / 2 + 0.015]}
        >
          <boxGeometry
            args={[width * 0.72, height * 0.72, 0.025]}
          />
          <meshStandardMaterial
            color="#24160f"
            roughness={0.55}
          />
        </mesh>

        <mesh
          position={[
            width * 0.82,
            height * 0.48,
            thickness / 2 + 0.045,
          ]}
        >
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial
            color="#c5a36b"
            metalness={0.8}
            roughness={0.25}
          />
        </mesh>
      </group>
    </group>
  );
}