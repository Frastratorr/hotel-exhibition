
import { useEffect, useRef } from "react";
import type { RapierRigidBody } from "@react-three/rapier";
import type { RefObject } from "react";
import type { PlayerKeys } from "./usePlayerControls";
import { PLAYER_CONFIG } from "../player.config";
import { INTERACTION_CONFIG } from "../../interaction/interaction.config";
import type { RegisteredScene } from "../../scene-system/SceneRegistry";
import { INITIAL_DOOR_REGISTRY } from "../../scene-system/DoorRegistry";

type Props = {
  bodyRef: RefObject<RapierRigidBody | null>;
  keys: RefObject<PlayerKeys>;
  scenes: RegisteredScene[];
};

export function usePlayerTransitions({
  bodyRef,
  keys,
  scenes,
}: Props) {
  const openedDoors = useRef<Record<string, boolean>>({});
  const archiveDoorOpen = useRef(false);

  const enteredScene = useRef(false);
  const enteredArchive = useRef(false);
  const returnToArchive = useRef(false);

  const returnPosition = useRef({
    ...PLAYER_CONFIG.interaction.returnPosition,
  });

  const resetKeys = () => {
    keys.current = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      interact: false,
    };
  };

  useEffect(() => {
    const handleDoorState = (event: Event) => {
      const customEvent = event as CustomEvent<{
        id: string;
        open: boolean;
      }>;

      const id = customEvent.detail.id;

      if (id === INTERACTION_CONFIG.doors.archiveEntryId) {
        archiveDoorOpen.current = customEvent.detail.open;
        return;
      }

      openedDoors.current[id] = customEvent.detail.open;
    };

    const handleEnterScene = (event: Event) => {
      const customEvent = event as CustomEvent<{
        sceneId: string;
        doorId: string;
        spawn?: {
          x: number;
          y: number;
          z: number;
        };
        returnToArchive?: boolean;
      }>;

      const { doorId, spawn } = customEvent.detail;
      const body = bodyRef.current;

      if (!spawn || !body) return;

      if (customEvent.detail.returnToArchive) {
        returnPosition.current = {
          x: 0,
          y: 1,
          z: -31.5,
        };

        returnToArchive.current = true;
      } else {
        const door = INITIAL_DOOR_REGISTRY.find(
          (item) => item.id === doorId
        );

        if (door) {
          const corridorOffset = 1.3;

          returnPosition.current = {
            x:
              door.position[0] +
              (door.side === "right"
                ? -corridorOffset
                : corridorOffset),
            y: 1,
            z: door.position[2],
          };
        }

        returnToArchive.current = false;
      }

      body.setTranslation(spawn, true);
      resetKeys();
    };

    const handleReturnToCorridor = () => {
      const body = bodyRef.current;

      if (!body) return;

      const shouldReturnToArchive = returnToArchive.current;

      body.setTranslation(returnPosition.current, true);
      resetKeys();

      enteredScene.current = false;

      if (!shouldReturnToArchive) {
        enteredArchive.current = false;
      }

      returnToArchive.current = false;

      if (shouldReturnToArchive) {
        window.dispatchEvent(
          new CustomEvent(INTERACTION_CONFIG.events.enterArchive)
        );
      }
    };

    window.addEventListener(
      INTERACTION_CONFIG.events.doorState,
      handleDoorState
    );

    window.addEventListener(
      INTERACTION_CONFIG.events.enterScene,
      handleEnterScene
    );

    window.addEventListener(
      INTERACTION_CONFIG.events.returnToCorridor,
      handleReturnToCorridor
    );

    return () => {
      window.removeEventListener(
        INTERACTION_CONFIG.events.doorState,
        handleDoorState
      );

      window.removeEventListener(
        INTERACTION_CONFIG.events.enterScene,
        handleEnterScene
      );

      window.removeEventListener(
        INTERACTION_CONFIG.events.returnToCorridor,
        handleReturnToCorridor
      );
    };
  }, [bodyRef, keys]);

  const checkEntry = (
    current: { x: number; z: number },
    next: { x: number; z: number }
  ): boolean => {
    const radius = PLAYER_CONFIG.movement.radius;

    for (const door of INITIAL_DOOR_REGISTRY) {
      const scene = scenes.find(
        (item) =>
          item.doorId === door.id &&
          item.status === "published"
      );

      if (!scene || !openedDoors.current[door.id]) continue;

      const crossedDoor =
        door.side === "right"
          ? current.x <= door.position[0] &&
            next.x > door.position[0]
          : current.x >= door.position[0] &&
            next.x < door.position[0];

      const insideDoorway =
        Math.abs(next.z - door.position[2]) <=
        1.55 / 2 - radius;

      if (
        crossedDoor &&
        insideDoorway &&
        !enteredScene.current
      ) {
        enteredScene.current = true;

        const spawnOffset = 2;

        const spawnX =
          door.position[0] +
          (door.side === "right" ? spawnOffset : -spawnOffset);

        window.dispatchEvent(
          new CustomEvent(INTERACTION_CONFIG.events.enterScene, {
            detail: {
              sceneId: scene.id,
              doorId: door.id,
              spawn: {
                x: spawnX,
                y: 1,
                z: door.position[2],
              },
            },
          })
        );

        return true;
      }
    }

    const archive = PLAYER_CONFIG.interaction.archive;
    const archiveThreshold = PLAYER_CONFIG.corridor.minZ;
    const archiveExitThreshold =
      archiveThreshold - archive.exitThresholdOffset;

    const archiveDoorwayHalfWidth =
      archive.doorwayHalfWidth - radius;

    const crossedIntoArchive =
      current.z >= archiveThreshold &&
      next.z < archiveThreshold;

    const crossedOutOfArchive =
      current.z < archiveExitThreshold &&
      next.z >= archiveExitThreshold;

    const insideArchiveDoorway =
      Math.abs(next.x) <= archiveDoorwayHalfWidth;

    if (
      crossedIntoArchive &&
      insideArchiveDoorway &&
      archiveDoorOpen.current &&
      !enteredArchive.current
    ) {
      const body = bodyRef.current;

      if (body) {
        body.setTranslation(archive.entryPosition, true);
        resetKeys();
      }

      enteredArchive.current = true;

      window.dispatchEvent(
        new CustomEvent(INTERACTION_CONFIG.events.enterArchive)
      );

      return true;
    }

    if (
      crossedOutOfArchive &&
      insideArchiveDoorway &&
      archiveDoorOpen.current &&
      enteredArchive.current
    ) {
      const body = bodyRef.current;

      if (body) {
        body.setTranslation(archive.exitPosition, true);
        resetKeys();
      }

      enteredArchive.current = false;

      window.dispatchEvent(
        new CustomEvent(INTERACTION_CONFIG.events.exitArchive)
      );

      return true;
    }

    return false;
  };

  return {
    openedDoors,
    archiveDoorOpen,
    checkEntry,
  };
}
