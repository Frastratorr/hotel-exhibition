
import {
  getDoorById,
  type RegisteredDoor,
} from "./DoorRegistry";

export type SceneStatus = "draft" | "published" | "disabled";

export type RegisteredScene = {
  id: string;
  title: string;
  creatorId: string;
  modelUrl: string;
  doorId: string;
  targetSize: number;
  status: SceneStatus;
};

export type SceneRegistry = {
  scenes: RegisteredScene[];
};

export const INITIAL_SCENE_REGISTRY: SceneRegistry = {
  scenes: [
    {
      id: "gallery-001",
      title: "First Gallery",
      creatorId: "system",
      modelUrl: "/models/Room.glb",
      doorId: "DR-R-003",
      targetSize: 10,
      status: "published",
    },
    {
      id: "gallery-002",
      title: "Second Gallery",
      creatorId: "system",
      modelUrl: "/models/Room.glb",
      doorId: "DR-L-003",
      targetSize: 10,
      status: "published",
    },
  ],
};

export function getPublishedScenes(
  registry: SceneRegistry
): RegisteredScene[] {
  return registry.scenes.filter(
    (scene) => scene.status === "published"
  );
}

export function getSceneByDoor(
  registry: SceneRegistry,
  doorId: string
): RegisteredScene | undefined {
  return registry.scenes.find(
    (scene) =>
      scene.doorId === doorId &&
      scene.status === "published"
  );
}

export function getScenePlacementOptions(
  scene: RegisteredScene,
  doors: RegisteredDoor[]
) {
  const door = getDoorById(doors, scene.doorId);

  if (!door) {
    throw new Error(`Door not found: ${scene.doorId}`);
  }

  return {
    targetPosition: door.position,
    targetDirection: door.side === "right"
      ? [1, 0, 0] as [number, number, number]
      : [-1, 0, 0] as [number, number, number],
  };
}

export function registerScene(
  registry: SceneRegistry,
  scene: RegisteredScene
): SceneRegistry {
  if (registry.scenes.some((item) => item.id === scene.id)) {
    throw new Error(`Scene ID already exists: ${scene.id}`);
  }

  if (
    registry.scenes.some(
      (item) =>
        item.doorId === scene.doorId &&
        item.status !== "disabled"
    )
  ) {
    throw new Error(`Door already has a registered scene: ${scene.doorId}`);
  }

  return {
    scenes: [...registry.scenes, scene],
  };
}

export function removeScene(
  registry: SceneRegistry,
  sceneId: string
): SceneRegistry {
  return {
    scenes: registry.scenes.filter(
      (scene) => scene.id !== sceneId
    ),
  };
}
