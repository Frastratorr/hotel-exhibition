
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { useHotelGLTF } from "@/lib/useHotelGLTF";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { analyzeScene } from "../scene-system/SceneAnalyzer";
import { normalizeScene } from "../scene-system/SceneNormalizer";
import { detectEntry } from "../scene-system/EntryDetector";
import { calculateScenePlacement } from "../scene-system/ScenePlacement";
import { createSceneLighting } from "../scene-system/SceneLighting";
import { createSceneCollisions } from "../scene-system/SceneCollision";
import {
  getScenePlacementOptions,
  type RegisteredScene,
} from "../scene-system/SceneRegistry";
import { INITIAL_DOOR_REGISTRY } from "../scene-system/DoorRegistry";

type RoomProps = {
  config: RegisteredScene;
  isActive: boolean;
};

export default function Room({ config, isActive }: RoomProps) {
  const { scene } = useHotelGLTF(config.modelUrl);
  const { camera } = useThree();

  const promptRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef(isActive);
  const nearExitRef = useRef(false);

  const [collisionEnabled, setCollisionEnabled] = useState(true);

  const cameraWorldPosition = useMemo(
    () => new THREE.Vector3(),
    []
  );

  const result = useMemo(() => {
    const clone = scene.clone(true);

    clone.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });

    clone.updateMatrixWorld(true);

    const analysis = analyzeScene(clone);
    const entry = detectEntry(clone, analysis);

    const normalized = normalizeScene(clone, analysis, {
      targetSize: config.targetSize,
      alignToFloor: true,
      centerHorizontally: true,
    });

    const lighting = createSceneLighting(normalized.scene);

    const placementOptions = getScenePlacementOptions(
      config,
      INITIAL_DOOR_REGISTRY
    );

    const placement = calculateScenePlacement(
      normalized,
      entry,
      placementOptions
    );

    const collisions = createSceneCollisions(
      analysis,
      normalized,
      placement
    );

    normalized.scene.updateMatrixWorld(true);

    const localBounds = new THREE.Box3().setFromObject(
      normalized.scene
    );

    const position = new THREE.Vector3(...placement.position);

    const transform = new THREE.Matrix4().compose(
      position,
      new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 1, 0),
        placement.rotationY
      ),
      new THREE.Vector3(1, 1, 1)
    );

    const worldBounds = localBounds.clone().applyMatrix4(transform);

    const localEntry = new THREE.Vector3(...entry.position)
      .multiplyScalar(normalized.scale)
      .add(new THREE.Vector3(...normalized.offset));

    const exitPoint = localEntry
      .applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        placement.rotationY
      )
      .add(position);

    const direction = new THREE.Vector3(
      ...placementOptions.targetDirection
    );

    const wallThickness = 0.3;

    const minX = worldBounds.min.x;
    const maxX = worldBounds.max.x;
    const minZ = worldBounds.min.z;
    const maxZ = worldBounds.max.z;

    const centerY = (worldBounds.min.y + worldBounds.max.y) / 2;

    const halfHeight = Math.max(
      (worldBounds.max.y - worldBounds.min.y) / 2 + 0.2,
      2
    );

    const walls: {
      position: [number, number, number];
      args: [number, number, number];
    }[] = [];

    const addXWall = (
      x: number,
      startZ: number,
      endZ: number
    ) => {
      const length = endZ - startZ;

      if (length <= 0.1) return;

      walls.push({
        position: [
          x,
          centerY,
          (startZ + endZ) / 2,
        ],
        args: [
          wallThickness / 2,
          halfHeight,
          length / 2,
        ],
      });
    };

    const addZWall = (z: number) => {
      walls.push({
        position: [
          (minX + maxX) / 2,
          centerY,
          z,
        ],
        args: [
          (maxX - minX) / 2,
          halfHeight,
          wallThickness / 2,
        ],
      });
    };

    addXWall(
      minX - wallThickness / 2,
      minZ,
      maxZ
    );

    addXWall(
      maxX + wallThickness / 2,
      minZ,
      maxZ
    );

    addZWall(minZ - wallThickness / 2);
    addZWall(maxZ + wallThickness / 2);

    const entryWall = {
      position: [
        direction.x >= 0
          ? minX - wallThickness / 2
          : maxX + wallThickness / 2,
        centerY,
        (minZ + maxZ) / 2,
      ] as [number, number, number],

      args: [
        wallThickness / 2,
        halfHeight,
        (maxZ - minZ) / 2,
      ] as [number, number, number],
    };

    return {
      analysis,
      entry,
      placementOptions,
      normalized,
      placement,
      exitPoint,
      walls,
      entryWall,
      lighting,
      collisions,
    };
  }, [scene, config]);

  useEffect(() => {
    activeRef.current = isActive;

    if (!isActive) {
      nearExitRef.current = false;
      setCollisionEnabled(true);

      if (promptRef.current) {
        promptRef.current.style.opacity = "0";
        promptRef.current.style.transform = "scale(0.85)";
      }
    }
  }, [isActive]);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("hotel-collision-status", {
        detail: {
          active: isActive,
          enabled: collisionEnabled,
        },
      })
    );
  }, [isActive, collisionEnabled]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!activeRef.current || event.repeat) return;

      if (event.code === "KeyC") {
        event.preventDefault();
        setCollisionEnabled((current) => !current);
        return;
      }

      if (
        event.code !== "KeyE" ||
        !nearExitRef.current
      ) {
        return;
      }

      window.dispatchEvent(
        new CustomEvent("hotel-exit-scene", {
          detail: {
            sceneId: config.id,
            doorId: config.doorId,
          },
        })
      );
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [config.id, config.doorId]);

  useFrame(() => {
    if (!activeRef.current) return;

    camera.getWorldPosition(cameraWorldPosition);

    const dx = cameraWorldPosition.x - result.exitPoint.x;
    const dz = cameraWorldPosition.z - result.exitPoint.z;
    const distance = Math.hypot(dx, dz);

    const visible = distance < 2.5;

    nearExitRef.current = visible;

    if (promptRef.current) {
      promptRef.current.style.opacity = visible ? "1" : "0";

      promptRef.current.style.transform = visible
        ? "scale(1)"
        : "scale(0.85)";
    }
  });

  return (
    <>
      {isActive && (
        <>
          <RigidBody
            type="fixed"
            colliders={false}
            userData={{ sceneId: config.id }}
          >
            <primitive
              object={result.normalized.scene}
              position={result.placement.position}
              rotation={[0, result.placement.rotationY, 0]}
            />
          </RigidBody>

          <RigidBody type="fixed" colliders={false}>
            {result.walls.map((wall, index) => (
              <CuboidCollider
                key={`wall-${index}`}
                position={wall.position}
                args={wall.args}
              />
            ))}
          </RigidBody>

          {collisionEnabled && (
            <RigidBody type="fixed" colliders={false}>
              {result.collisions.map((collider) => (
                <CuboidCollider
                  key={collider.id}
                  position={collider.position}
                  args={collider.args}
                  rotation={collider.rotation}
                />
              ))}
            </RigidBody>
          )}
        </>
      )}

      <Html
        position={[
          result.exitPoint.x,
          1.8,
          result.exitPoint.z,
        ]}
        center
        distanceFactor={5}
        style={{
          pointerEvents: "none",
          width: "max-content",
        }}
      >
        <div
          ref={promptRef}
          style={{
            padding: "9px 13px",
            background: "rgba(15, 12, 10, 0.9)",
            border: "1px solid rgba(255,255,255,0.7)",
            color: "#fff",
            fontFamily: "Arial, sans-serif",
            fontSize: "10px",
            letterSpacing: "1.5px",
            whiteSpace: "nowrap",
            opacity: 0,
            transform: "scale(0.85)",
            transition: "opacity 180ms ease, transform 180ms ease",
          }}
        >
          PRESS E TO RETURN
        </div>
      </Html>
    </>
  );
}
