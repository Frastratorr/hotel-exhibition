
"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

type Props = {
  enabled: boolean;
};

const SENSITIVITY = 0.002;
const MAX_POLAR_ANGLE = Math.PI / 2 - 0.01;

export default function FirstPersonControls({ enabled }: Props) {
  const { camera, gl } = useThree();

  const movementX = useRef(0);
  const movementY = useRef(0);
  const euler = useRef(new THREE.Euler(0, 0, 0, "YXZ"));

  useEffect(() => {
    const element = gl.domElement;

    const handleClick = () => {
      if (!enabled) return;
      if (document.pointerLockElement === element) return;

      element.requestPointerLock();
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (document.pointerLockElement !== element) return;

      movementX.current += event.movementX;
      movementY.current += event.movementY;
    };

    const handlePointerLockChange = () => {
      movementX.current = 0;
      movementY.current = 0;
    };

    element.addEventListener("click", handleClick);
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener(
      "pointerlockchange",
      handlePointerLockChange
    );

    return () => {
      element.removeEventListener("click", handleClick);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener(
        "pointerlockchange",
        handlePointerLockChange
      );
    };
  }, [enabled, gl]);

  useEffect(() => {
    if (!enabled && document.pointerLockElement === gl.domElement) {
      document.exitPointerLock();
    }
  }, [enabled, gl]);

  useFrame(() => {
    if (document.pointerLockElement !== gl.domElement) return;

    const x = movementX.current;
    const y = movementY.current;

    movementX.current = 0;
    movementY.current = 0;

    if (x === 0 && y === 0) return;

    euler.current.setFromQuaternion(camera.quaternion);

    euler.current.y -= x * SENSITIVITY;
    euler.current.x -= y * SENSITIVITY;

    euler.current.x = THREE.MathUtils.clamp(
      euler.current.x,
      -MAX_POLAR_ANGLE,
      MAX_POLAR_ANGLE
    );

    camera.quaternion.setFromEuler(euler.current);
  });

  return null;
}
