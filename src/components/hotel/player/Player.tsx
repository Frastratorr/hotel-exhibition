
"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  CapsuleCollider,
  RigidBody,
  useRapier,
} from "@react-three/rapier";
import type {
  RapierCollider,
  RapierRigidBody,
} from "@react-three/rapier";
import * as THREE from "three";
import { CORRIDOR_CONFIG } from "../corridor/corridor.config";

export default function Player() {
  const { camera } = useThree();
  const { world } = useRapier();

  const bodyRef = useRef<RapierRigidBody>(null);
  const colliderRef = useRef<RapierCollider>(null);

  const characterControllerRef = useRef<
    ReturnType<typeof world.createCharacterController> | null
  >(null);

  const keys = useRef<Record<string, boolean>>({});
  const forward = useRef(new THREE.Vector3());
  const right = useRef(new THREE.Vector3());
  const movement = useRef(new THREE.Vector3());
  const centralDoorOpen = useRef(false);

  const playerRadius = 0.25;
  const speed = 4;

  const corridorLimitX = 1.9 - playerRadius;
  const corridorLimitZ = 14.9 - playerRadius;

  const doorwayHalfWidth =
    CORRIDOR_CONFIG.doors.width / 2 - playerRadius;

  const doorWidth = CORRIDOR_CONFIG.doors.width;
  const doorX = CORRIDOR_CONFIG.dimensions.width / 2 - 0.18;
  const doorThickness = 0.12;

  useEffect(() => {
    const controller = world.createCharacterController(0.01);
    controller.setSlideEnabled(true);

    characterControllerRef.current = controller;

    return () => {
      world.removeCharacterController(controller);
      characterControllerRef.current = null;
    };
  }, [world]);

  useEffect(() => {
    camera.position.set(0, 2, 12);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (["KeyW", "KeyA", "KeyS", "KeyD"].includes(event.code)) {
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

    const handleDoorState = (event: Event) => {
      const customEvent = event as CustomEvent<{
        id: string;
        open: boolean;
      }>;

      if (customEvent.detail.id === "1-0") {
        centralDoorOpen.current = customEvent.detail.open;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("hotel-door-state", handleDoorState);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("hotel-door-state", handleDoorState);
    };
  }, [camera]);

  useFrame((_, delta) => {
    const body = bodyRef.current;
    const collider = colliderRef.current;
    const characterController = characterControllerRef.current;

    if (!body || !collider || !characterController) return;

    const move = movement.current.set(0, 0, 0);

    camera.getWorldDirection(forward.current);
    forward.current.y = 0;
    forward.current.normalize();

    right.current.crossVectors(forward.current, camera.up).normalize();

    if (keys.current.KeyW) move.add(forward.current);
    if (keys.current.KeyS) move.sub(forward.current);
    if (keys.current.KeyD) move.add(right.current);
    if (keys.current.KeyA) move.sub(right.current);

    const position = body.translation();

    if (move.lengthSq() > 0) {
      move.normalize();

      const distance = speed * Math.min(delta, 0.05);

      let moveX = move.x * distance;
      let moveZ = move.z * distance;

      let nextX = position.x + moveX;
      let nextZ = position.z + moveZ;

      const crossingIntoRoom =
        position.x <= corridorLimitX && nextX > corridorLimitX;

      const crossingOutOfRoom =
        position.x > corridorLimitX && nextX <= corridorLimitX;

      if (
        (crossingIntoRoom || crossingOutOfRoom) &&
        Math.abs(nextZ) > doorwayHalfWidth
      ) {
        moveX = 0;
        nextX = position.x;
      }

      if (nextX <= corridorLimitX) {
        nextX = THREE.MathUtils.clamp(
          nextX,
          -corridorLimitX,
          corridorLimitX
        );

        nextZ = THREE.MathUtils.clamp(
          nextZ,
          -corridorLimitZ,
          corridorLimitZ
        );

        moveX = nextX - position.x;
        moveZ = nextZ - position.z;
      }

      const isBlockedByDoor = (x: number, z: number) => {
        const angle = centralDoorOpen.current
          ? -Math.PI / 2
          : 0;

        const halfWidth = doorWidth / 2;

        const centerX = doorX + Math.sin(angle) * halfWidth;
        const centerZ = -halfWidth + Math.cos(angle) * halfWidth;

        const dx = x - centerX;
        const dz = z - centerZ;

        const localX = Math.cos(angle) * dx - Math.sin(angle) * dz;
        const localZ = Math.sin(angle) * dx + Math.cos(angle) * dz;

        const closestX = THREE.MathUtils.clamp(
          localX,
          -doorThickness / 2,
          doorThickness / 2
        );

        const closestZ = THREE.MathUtils.clamp(
          localZ,
          -halfWidth,
          halfWidth
        );

        const distanceX = localX - closestX;
        const distanceZ = localZ - closestZ;

        return (
          distanceX * distanceX + distanceZ * distanceZ <
          playerRadius * playerRadius
        );
      };

      if (isBlockedByDoor(nextX, nextZ)) {
        const canMoveX = !isBlockedByDoor(nextX, position.z);
        const canMoveZ = !isBlockedByDoor(position.x, nextZ);

        if (canMoveX) {
          moveZ = 0;
        } else if (canMoveZ) {
          moveX = 0;
        } else {
          moveX = 0;
          moveZ = 0;
        }
      }

      characterController.computeColliderMovement(collider, {
        x: moveX,
        y: 0,
        z: moveZ,
      });

      const correctedMovement =
        characterController.computedMovement();

      const nextPosition = {
        x: position.x + correctedMovement.x,
        y: position.y + correctedMovement.y,
        z: position.z + correctedMovement.z,
      };

      body.setNextKinematicTranslation(nextPosition);

      camera.position.set(
        nextPosition.x,
        nextPosition.y + 1,
        nextPosition.z
      );
    } else {
      const position = body.translation();

      camera.position.set(
        position.x,
        position.y + 1,
        position.z
      );
    }
  });

  return (
    <RigidBody
      ref={bodyRef}
      type="kinematicPosition"
      colliders={false}
      position={[0, 1, 12]}
      enabledRotations={[false, false, false]}
    >
      <CapsuleCollider
        ref={colliderRef}
        args={[0.75, playerRadius]}
      />
    </RigidBody>
  );
}
