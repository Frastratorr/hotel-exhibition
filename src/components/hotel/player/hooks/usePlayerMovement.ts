
import { useBeforePhysicsStep } from "@react-three/rapier";
import { useRef } from "react";
import type { RefObject } from "react";
import { useRapier } from "@react-three/rapier";
import type {
  RapierCollider,
  RapierRigidBody,
} from "@react-three/rapier";
import * as THREE from "three";
import { PLAYER_CONFIG } from "../player.config";
import type { RegisteredScene } from "../../scene-system/SceneRegistry";
import type { PlayerKeys } from "./usePlayerControls";
import { resolvePlayerMovement } from "./usePlayerCollision";

type CharacterController = ReturnType<
  ReturnType<typeof useRapier>["world"]["createCharacterController"]
>;

type Props = {
  bodyRef: RefObject<RapierRigidBody | null>;
  colliderRef: RefObject<RapierCollider | null>;
  cameraRef: RefObject<THREE.PerspectiveCamera | null>;
  controllerRef: RefObject<CharacterController | null>;
  keys: RefObject<PlayerKeys>;
  openedDoors: RefObject<Record<string, boolean>>;
  archiveDoorOpen: RefObject<boolean>;
  sceneDoorOpen: boolean;
  scenes: RegisteredScene[];
  isSceneActive: boolean;
  checkEntry: (
    current: { x: number; z: number },
    next: { x: number; z: number }
  ) => boolean;
};

const PHYSICS_STEP = 1 / 60;

export function usePlayerMovement({
  bodyRef,
  colliderRef,
  cameraRef,
  controllerRef,
  keys,
  openedDoors,
  archiveDoorOpen,
  sceneDoorOpen,
  scenes,
  isSceneActive,
  checkEntry,
}: Props) {
  const { world } = useRapier();

  const forward = useRef(new THREE.Vector3());
  const right = useRef(new THREE.Vector3());
  const movement = useRef(new THREE.Vector3());

  useBeforePhysicsStep(() => {
    const body = bodyRef.current;
    const collider = colliderRef.current;
    const controller = controllerRef.current;
    const camera = cameraRef.current;

    if (!body || !collider || !controller || !camera) return;

    const position = body.translation();
    const move = movement.current.set(0, 0, 0);

    camera.getWorldDirection(forward.current);
    forward.current.y = 0;

    if (forward.current.lengthSq() > 0) {
      forward.current.normalize();
    }

    right.current
      .crossVectors(forward.current, camera.up)
      .normalize();

    if (keys.current.forward) {
      move.add(forward.current);
    }

    if (keys.current.backward) {
      move.sub(forward.current);
    }

    if (keys.current.right) {
      move.add(right.current);
    }

    if (keys.current.left) {
      move.sub(right.current);
    }

    if (move.lengthSq() === 0) return;

    move.normalize();

    const distance =
      PLAYER_CONFIG.movement.speed * PHYSICS_STEP;

    const resolved = isSceneActive
      ? {
          x: move.x * distance,
          z: move.z * distance,
        }
      : resolvePlayerMovement(
          {
            x: position.x,
            z: position.z,
          },
          {
            x: move.x * distance,
            z: move.z * distance,
          },
          openedDoors.current,
          scenes,
          archiveDoorOpen.current,
          sceneDoorOpen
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

    if (!isSceneActive) {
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
    }

    body.setNextKinematicTranslation(nextPosition);
  });
}
