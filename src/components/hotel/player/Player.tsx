
"use client";

import { useEffect, useRef } from "react";
import { RigidBody, CapsuleCollider, useRapier } from "@react-three/rapier";
import type {
  RapierCollider,
  RapierRigidBody,
} from "@react-three/rapier";
import { PLAYER_CONFIG } from "./player.config";
import { usePlayerControls } from "./hooks/usePlayerControls";
import { usePlayerMovement } from "./hooks/usePlayerMovement";
import { usePlayerTransitions } from "./hooks/usePlayerTransitions";

export default function Player() {
  const { world } = useRapier();

  const bodyRef = useRef<RapierRigidBody>(null);
  const colliderRef = useRef<RapierCollider>(null);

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
    controllerRef,
    keys,
    openedDoors,
    archiveDoorOpen,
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
