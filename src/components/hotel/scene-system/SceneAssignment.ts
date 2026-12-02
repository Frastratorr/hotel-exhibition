
import type { RegisteredScene, SceneRegistry } from "./SceneRegistry";
import type { RegisteredDoor } from "./DoorRegistry";
import { generateSceneId } from "./SceneIdGenerator";

export type SceneAssignmentResult = {
  registry: SceneRegistry;
  scene: RegisteredScene;
};

export function getAssignedDoorIds(
  registry: SceneRegistry
): string[] {
  return registry.scenes
    .filter((scene) => scene.status !== "disabled")
    .map((scene) => scene.doorId);
}

export function getAvailableDoors(
  registry: SceneRegistry,
  doors: RegisteredDoor[]
): RegisteredDoor[] {
  const assignedIds = getAssignedDoorIds(registry);

  return doors.filter(
    (door) => !assignedIds.includes(door.id)
  );
}

export function assignSceneToDoor(
  registry: SceneRegistry,
  config: Omit<RegisteredScene, "id" | "doorId">,
  doorId: string
): SceneAssignmentResult {
  const doorExists = INITIAL_DOOR_IDS.includes(doorId);

  if (!doorExists) {
    throw new Error(`Unknown door: ${doorId}`);
  }

  const availableDoors = getAvailableDoors(
    registry,
    INITIAL_DOORS
  );

  if (!availableDoors.some((door) => door.id === doorId)) {
    throw new Error(`Door is already occupied: ${doorId}`);
  }

  const scene: RegisteredScene = {
    ...config,
    id: generateSceneId(
      registry.scenes.map((item) => item.id)
    ),
    doorId,
  };

  return {
    registry: {
      scenes: [...registry.scenes, scene],
    },
    scene,
  };
}

import {
  INITIAL_DOOR_REGISTRY,
} from "./DoorRegistry";

const INITIAL_DOORS = INITIAL_DOOR_REGISTRY;
const INITIAL_DOOR_IDS = INITIAL_DOORS.map((door) => door.id);
