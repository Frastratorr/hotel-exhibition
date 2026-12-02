
import * as THREE from "three";
import { PLAYER_CONFIG } from "../player.config";
import { CORRIDOR_CONFIG } from "../../corridor/corridor.config";
import { INITIAL_DOOR_REGISTRY } from "../../scene-system/DoorRegistry";
import {
  INITIAL_SCENE_REGISTRY,
  getSceneByDoor,
} from "../../scene-system/SceneRegistry";

export type PlayerPosition = {
  x: number;
  z: number;
};

export type PlayerMovement = {
  x: number;
  z: number;
};

function canPassDoor(
  side: "left" | "right",
  x: number,
  z: number,
  openedDoors: Record<string, boolean>
) {
  const radius = PLAYER_CONFIG.movement.radius;
  const halfWidth = CORRIDOR_CONFIG.doors.width / 2 - radius;

  return INITIAL_DOOR_REGISTRY.some((door) => {
    if (door.side !== side) return false;

    const scene = getSceneByDoor(
      INITIAL_SCENE_REGISTRY,
      door.id
    );

    if (!scene || !openedDoors[door.id]) return false;

    return Math.abs(z - door.position[2]) <= halfWidth;
  });
}

export function resolvePlayerMovement(
  position: PlayerPosition,
  movement: PlayerMovement,
  openedDoors: Record<string, boolean>,
  archiveDoorOpen = false
): PlayerMovement {
  const radius = PLAYER_CONFIG.movement.radius;
  const corridor = PLAYER_CONFIG.corridor;
  const archiveThreshold = corridor.minZ;

  let moveX = movement.x;
  let moveZ = movement.z;

  const targetX = position.x + moveX;
  const targetZ = position.z + moveZ;

  const isInArchive = position.z < archiveThreshold;

  if (isInArchive) {
    const archiveMinX = -6.65 + radius;
    const archiveMaxX = 6.65 - radius;
    const archiveMinZ = -33.65 + radius;

    const doorHalfWidth = 1 - radius;
    const doorPlaneZ = -16.18;

    const crossingArchiveDoor =
      position.z <= doorPlaneZ && targetZ > doorPlaneZ;

    if (
      crossingArchiveDoor &&
      (!archiveDoorOpen || Math.abs(targetX) > doorHalfWidth)
    ) {
      moveZ = 0;
    }

    const clampedX = THREE.MathUtils.clamp(
      position.x + moveX,
      archiveMinX,
      archiveMaxX
    );

    const archiveMaxZ = archiveDoorOpen
      ? archiveThreshold
      : doorPlaneZ - radius;

    const clampedZ = THREE.MathUtils.clamp(
      position.z + moveZ,
      archiveMinZ,
      archiveMaxZ
    );

    return {
      x: clampedX - position.x,
      z: clampedZ - position.z,
    };
  }

  // Если игрок уже находится за боковой границей коридора,
  // значит он находится внутри зарегистрированной комнаты.
  // В этом случае движение ограничивается физическими
  // коллайдерами самой комнаты, а не границами коридора.
  const isInsideRoom =
    position.x > corridor.maxX ||
    position.x < corridor.minX;

  if (isInsideRoom) {
    return movement;
  }

  const insideRightDoor = canPassDoor(
    "right",
    targetX,
    targetZ,
    openedDoors
  );

  const insideLeftDoor = canPassDoor(
    "left",
    targetX,
    targetZ,
    openedDoors
  );

  const maxX = insideRightDoor
    ? 2.2
    : corridor.maxX;

  const minX = insideLeftDoor
    ? -2.2
    : corridor.minX;

  const clampedX = THREE.MathUtils.clamp(
    targetX,
    minX,
    maxX
  );

  const clampedZ = THREE.MathUtils.clamp(
    targetZ,
    corridor.minZ,
    corridor.maxZ
  );

  moveX = clampedX - position.x;
  moveZ = clampedZ - position.z;

  const crossingArchive =
    (position.z >= archiveThreshold && targetZ < archiveThreshold) ||
    (position.z < archiveThreshold && targetZ >= archiveThreshold);

  if (
    crossingArchive &&
    Math.abs(position.x + moveX) > 1 - radius
  ) {
    moveZ = 0;
  }

  return {
    x: moveX,
    z: moveZ,
  };
}
