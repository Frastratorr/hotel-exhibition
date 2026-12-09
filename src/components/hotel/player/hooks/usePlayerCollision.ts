
import * as THREE from "three";
import { PLAYER_CONFIG } from "../player.config";
import { CORRIDOR_CONFIG } from "../../corridor/corridor.config";
import { INITIAL_DOOR_REGISTRY } from "../../scene-system/DoorRegistry";
import type { RegisteredScene } from "../../scene-system/SceneRegistry";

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
  z: number,
  openedDoors: Record<string, boolean>,
  scenes: RegisteredScene[]
) {
  const radius = PLAYER_CONFIG.movement.radius;
  const halfWidth = CORRIDOR_CONFIG.doors.width / 2 - radius;

  return INITIAL_DOOR_REGISTRY.some((door) => {
    if (door.side !== side) return false;

    const scene = scenes.find(
      (item) =>
        item.doorId === door.id &&
        item.status === "published"
    );

    if (!scene || !openedDoors[door.id]) return false;

    return Math.abs(z - door.position[2]) <= halfWidth;
  });
}

export function resolvePlayerMovement(
  position: PlayerPosition,
  movement: PlayerMovement,
  openedDoors: Record<string, boolean>,
  scenes: RegisteredScene[],
  archiveDoorOpen = false,
  sceneDoorOpen = false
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

    const insideSceneDoorway =
      Math.abs(targetX) <= 1 - radius;

    const archiveMinZ =
      sceneDoorOpen && insideSceneDoorway
        ? -100
        : -33.65 + radius;

    const doorHalfWidth = 1 - radius;
    const doorPlaneZ = -16.18;

    const insideArchiveDoorway =
      Math.abs(targetX) <= doorHalfWidth;

    const crossingArchiveDoor =
      position.z <= doorPlaneZ &&
      targetZ > doorPlaneZ;

    if (
      crossingArchiveDoor &&
      (!archiveDoorOpen || !insideArchiveDoorway)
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

  const isInsideRoom =
    position.x > corridor.maxX ||
    position.x < corridor.minX;

  if (isInsideRoom) {
    return movement;
  }

  const insideRightDoor = canPassDoor(
    "right",
    targetZ,
    openedDoors,
    scenes
  );

  const insideLeftDoor = canPassDoor(
    "left",
    targetZ,
    openedDoors,
    scenes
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

  const insideArchiveEntrance =
    archiveDoorOpen &&
    Math.abs(clampedX) <= 1 - radius;

  const corridorMinZ = insideArchiveEntrance
    ? archiveThreshold - 0.2
    : archiveThreshold;

  const clampedZ = THREE.MathUtils.clamp(
    targetZ,
    corridorMinZ,
    corridor.maxZ
  );

  moveX = clampedX - position.x;
  moveZ = clampedZ - position.z;

  if (
    !insideArchiveEntrance &&
    targetZ < archiveThreshold
  ) {
    moveZ = Math.max(
      0,
      archiveThreshold - position.z
    );
  }

  return {
    x: moveX,
    z: moveZ,
  };
}
