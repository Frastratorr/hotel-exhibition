
"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export default function Player() {
  const { camera } = useThree();

  const keys = useRef<Record<string, boolean>>({});
  const forward = useRef(new THREE.Vector3());
  const right = useRef(new THREE.Vector3());
  const movement = useRef(new THREE.Vector3());

  const playerRadius = 0.25;
  const wallLimitX = 1.9 - playerRadius;
  const wallLimitZ = 14.9 - playerRadius;

  useEffect(() => {
    camera.position.set(0, 1.65, 12);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        ["KeyW", "KeyA", "KeyS", "KeyD"].includes(event.code)
      ) {
        event.preventDefault();
      }

      keys.current[event.code] = true;
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      keys.current[event.code] = false;
    };

    const handleBlur = () => {
      keys.current = {};
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    };
  }, [camera]);

  useFrame((_, delta) => {
    const move = movement.current.set(0, 0, 0);

    camera.getWorldDirection(forward.current);
    forward.current.y = 0;
    forward.current.normalize();

    right.current.crossVectors(forward.current, camera.up).normalize();

    if (keys.current.KeyW) move.add(forward.current);
    if (keys.current.KeyS) move.sub(forward.current);
    if (keys.current.KeyD) move.add(right.current);
    if (keys.current.KeyA) move.sub(right.current);

    if (move.lengthSq() > 0) {
      move.normalize();

      const distance = 4 * delta;

      camera.position.x = THREE.MathUtils.clamp(
        camera.position.x + move.x * distance,
        -wallLimitX,
        wallLimitX
      );

      camera.position.z = THREE.MathUtils.clamp(
        camera.position.z + move.z * distance,
        -wallLimitZ,
        wallLimitZ
      );
    }

    camera.position.y = 1.65;
  });

  return null;
}
