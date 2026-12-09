
"use client";

import { useEffect, useRef } from "react";
import { PerspectiveCamera } from "@react-three/drei";
import {
  RigidBody,
  CapsuleCollider,
  useRapier,
} from "@react-three/rapier";
import type {
  RapierCollider,
  RapierRigidBody,
} from "@react-three/rapier";
import type * as THREE from "three";
import { PLAYER_CONFIG } from "./player.config";
import { usePlayerControls } from "./hooks/usePlayerControls";
import { usePlayerMovement } from "./hooks/usePlayerMovement";
import { usePlayerTransitions } from "./hooks/usePlayerTransitions";
import type { RegisteredScene } from "../scene-system/SceneRegistry";

type PlayerProps = {
  scenes: RegisteredScene[];
  activeSceneId: string | null;
  sceneDoorOpen: boolean;
};

export default function Player({
  scenes,
  activeSceneId,
  sceneDoorOpen,
}: PlayerProps) {
  const { world } = useRapier();

  const bodyRef = useRef<RapierRigidBody>(null);
  const colliderRef = useRef<RapierCollider>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);

  const controllerRef = useRef<
    ReturnType<typeof world.createCharacterController> | null
  >(null);

  const keys = usePlayerControls();

  const {
    openedDoors,
    archiveDoorOpen,
    checkEntry,
  } = usePlayerTransitions({
    bodyRef,
    keys,
    scenes,
  });

  useEffect(() => {
    const controller = world.createCharacterController(0.01);
    controller.setSlideEnabled(true);

    controllerRef.current = controller;

    return () => {
      world.removeCharacterController(controller);
      controllerRef.current = null;
    };
  }, [world]);

  usePlayerMovement({
    bodyRef,
    colliderRef,
    cameraRef,
    controllerRef,
    keys,
    openedDoors,
    archiveDoorOpen,
    sceneDoorOpen,
    scenes,
    isSceneActive: activeSceneId !== null,
    checkEntry,
  });

  return (
    <RigidBody
      ref={bodyRef}
      type="kinematicPosition"
      colliders={false}
      position={[
        PLAYER_CONFIG.spawn.x,
        PLAYER_CONFIG.spawn.y,
        PLAYER_CONFIG.spawn.z,
      ]}
      enabledRotations={[false, false, false]}
    >
      <PerspectiveCamera
        ref={cameraRef}
        makeDefault
        position={[0, 1, 0]}
        fov={75}
        near={0.1}
        far={100}
      />

      <CapsuleCollider
        ref={colliderRef}
        args={[
          0.75,
          PLAYER_CONFIG.movement.radius,
        ]}
      />
    </RigidBody>
  );
}
