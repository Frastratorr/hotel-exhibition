
import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import type { RefObject } from "react";
import {
  useRapier,
} from "@react-three/rapier";
import type {
  RapierCollider,
  RapierRigidBody,
} from "@react-three/rapier";
import * as THREE from "three";
import { PLAYER_CONFIG } from "../player.config";
import type { PlayerKeys } from "./usePlayerControls";
import { resolvePlayerMovement } from "./usePlayerCollision";

type CharacterController = ReturnType<
  ReturnType<typeof useRapier>["world"]["createCharacterController"]
>;

type Props = {
  bodyRef: RefObject<RapierRigidBody | null>;
  colliderRef: RefObject<RapierCollider | null>;
  controllerRef: RefObject<CharacterController | null>;
  keys: RefObject<PlayerKeys>;
  openedDoors: RefObject<Record<string, boolean>>;
  archiveDoorOpen: RefObject<boolean>;
  checkEntry: (
    current: { x: number; z: number },
    next: { x: number; z: number }
  ) => boolean;
};

export function usePlayerMovement({
  bodyRef,
  colliderRef,
  controllerRef,
  keys,
  openedDoors,
  archiveDoorOpen,
  checkEntry,
}: Props) {
  const { camera } = useThree();

  const forward = useRef(new THREE.Vector3());
  const right = useRef(new THREE.Vector3());
  const movement = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const body = bodyRef.current;
    const collider = colliderRef.current;
    const controller = controllerRef.current;

    if (!body || !collider || !controller) return;

    const position = body.translation();
    const move = movement.current.set(0, 0, 0);

    camera.getWorldDirection(forward.current);
    forward.current.y = 0;
    forward.current.normalize();

    right.current
      .crossVectors(forward.current, camera.up)
      .normalize();

    if (keys.current.forward) move.add(forward.current);
    if (keys.current.backward) move.sub(forward.current);
    if (keys.current.right) move.add(right.current);
    if (keys.current.left) move.sub(right.current);

    if (move.lengthSq() === 0) {
      camera.position.set(
        position.x,
        position.y + 1,
        position.z
      );
      return;
    }

    move.normalize();

    const distance =
      PLAYER_CONFIG.movement.speed * Math.min(delta, 0.05);

    const resolved = resolvePlayerMovement(
      {
        x: position.x,
        z: position.z,
      },
      {
        x: move.x * distance,
        z: move.z * distance,
      },
      openedDoors.current,
      archiveDoorOpen.current
    );

    controller.computeColliderMovement(collider, {
      x: resolved.x,
      y: 0,
      z: resolved.z,
    });

    const corrected = controller.computedMovement();

    const nextPosition = {
      x: position.x + corrected.x,
      y: position.y + corrected.y,
      z: position.z + corrected.z,
    };

    const didTransition = checkEntry(
      {
        x: position.x,
        z: position.z,
      },
      {
        x: nextPosition.x,
        z: nextPosition.z,
      }
    );

    if (didTransition) return;

    body.setNextKinematicTranslation(nextPosition);

    camera.position.set(
      nextPosition.x,
      nextPosition.y + 1,
      nextPosition.z
    );
  });

  return { camera };
}
