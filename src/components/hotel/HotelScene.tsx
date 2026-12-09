
"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import FirstPersonControls from "./player/FirstPersonControls";
import {
  Physics,
  RigidBody,
  CuboidCollider,
} from "@react-three/rapier";
import HotelCorridor from "./corridor/HotelCorridor";
import ArchiveHall from "./archive/ArchiveHall";
import ArchiveMenu from "./archive/menu/ArchiveMenu";
import Room from "./rooms/Room";
import Player from "./player/Player";
import { INTERACTION_CONFIG } from "./interaction/interaction.config";
import type { RegisteredScene } from "./scene-system/SceneRegistry";
import { usePerformance } from "./performance/usePerformance";
import PerformanceMonitor from "./performance/PerformanceMonitor";
import PerformanceOverlay from "./performance/PerformanceOverlay";

function HotelLighting({
  isRoomActive,
}: {
  isRoomActive: boolean;
}) {
  if (isRoomActive) return null;

  return (
    <>
      <ambientLight intensity={0.65} />
      <hemisphereLight args={["#ffe4c4", "#302018", 0.7]} />
      <directionalLight position={[0, 8, 8]} intensity={0.8} />
    </>
  );
}

const ARCHIVE_BOOKSHELVES: [number, number, number][] = [
  [-5.7, 0, -3],
  [-5.7, 0, 1],
  [-5.7, 0, 5],
  [5.7, 0, -3],
  [5.7, 0, 1],
  [5.7, 0, 5],
];

const ARCHIVE_COLUMNS: [number, number, number][] = [
  [-3.8, 0, -4],
  [3.8, 0, -4],
  [-3.8, 0, 4],
  [3.8, 0, 4],
];

function ArchiveColliders() {
  return (
    <RigidBody
      type="fixed"
      colliders={false}
      position={[0, 0, -25]}
    >
      <CuboidCollider position={[0, -0.15, 0]} args={[7, 0.15, 9]} />
      <CuboidCollider position={[0, 5, 0]} args={[7, 0.15, 9]} />

      <CuboidCollider position={[-7, 2.5, 0]} args={[0.15, 2.5, 9]} />
      <CuboidCollider position={[7, 2.5, 0]} args={[0.15, 2.5, 9]} />

      <CuboidCollider
        position={[-4.25, 2.5, -9]}
        args={[2.75, 2.5, 0.15]}
      />

      <CuboidCollider
        position={[4.25, 2.5, -9]}
        args={[2.75, 2.5, 0.15]}
      />

      <CuboidCollider
        position={[0, 4.05, -9]}
        args={[1.2, 0.85, 0.15]}
      />

      <CuboidCollider position={[-4, 2.5, 9]} args={[3, 2.5, 0.15]} />
      <CuboidCollider position={[4, 2.5, 9]} args={[3, 2.5, 0.15]} />

      <CuboidCollider
        position={[0, 4.15, 9]}
        args={[1, 0.85, 0.15]}
      />

      {ARCHIVE_BOOKSHELVES.map((position, index) => (
        <CuboidCollider
          key={`bookshelf-${index}`}
          position={[position[0], 1.8, position[2] + 0.1]}
          args={[1.5, 1.8, 0.5]}
        />
      ))}

      {ARCHIVE_COLUMNS.map((position, index) => (
        <CuboidCollider
          key={`column-${index}`}
          position={[position[0], 2, position[2]]}
          args={[0.43, 2.1, 0.43]}
        />
      ))}

      <CuboidCollider
        position={[0, 0.65, 0]}
        args={[1.4, 0.65, 0.83]}
      />
    </RigidBody>
  );
}

export default function HotelScene() {
  const [activeSceneId, setActiveSceneId] = useState<string | null>(null);
  const [isArchiveActive, setIsArchiveActive] = useState(false);
  const [isArchiveMenuOpen, setIsArchiveMenuOpen] = useState(false);
  const [isSceneDoorOpen, setIsSceneDoorOpen] = useState(false);
  const [selectedScene, setSelectedScene] = useState<RegisteredScene | null>(null);
  const [scenes, setScenes] = useState<RegisteredScene[]>([]);

  const exitPendingRef = useRef(false);
  const exitFrameRef = useRef<number | null>(null);

  const { profile } = usePerformance();

  useEffect(() => {
    let cancelled = false;

    const loadPublishedScenes = async () => {
      try {
        const response = await fetch("/api/scenes/published");

        if (!response.ok) return;

        const data = await response.json();

        if (!Array.isArray(data.scenes) || cancelled) return;

        setScenes(data.scenes as RegisteredScene[]);
      } catch {
        return;
      }
    };

    loadPublishedScenes();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleSceneSelected = (event: Event) => {
      const customEvent = event as CustomEvent<{ scene: RegisteredScene }>;
      const scene = customEvent.detail?.scene;

      if (!scene || !scenes.some((item) => item.id === scene.id)) return;

      setSelectedScene(scene);
      setIsSceneDoorOpen(false);
    };

    const handleSceneDoorState = (event: Event) => {
      const customEvent = event as CustomEvent<{ open: boolean }>;
      setIsSceneDoorOpen(customEvent.detail.open);
    };

    window.addEventListener("archive-scene-selected", handleSceneSelected);
    window.addEventListener("archive-scene-door-state", handleSceneDoorState);

    return () => {
      window.removeEventListener("archive-scene-selected", handleSceneSelected);
      window.removeEventListener("archive-scene-door-state", handleSceneDoorState);
    };
  }, [scenes]);

  useEffect(() => {
    const handleEnterScene = (event: Event) => {
      const customEvent = event as CustomEvent<{
        sceneId: string;
        doorId: string;
      }>;

      const sceneExists = scenes.some(
        (scene) => scene.id === customEvent.detail.sceneId
      );

      if (!sceneExists) return;

      if (exitFrameRef.current !== null) {
        cancelAnimationFrame(exitFrameRef.current);
        exitFrameRef.current = null;
      }

      exitPendingRef.current = false;

      setIsArchiveActive(false);
      setIsArchiveMenuOpen(false);
      setActiveSceneId(customEvent.detail.sceneId);
    };

    const handleExitScene = (event: Event) => {
      const customEvent = event as CustomEvent<{
        sceneId: string;
        doorId: string;
      }>;

      if (activeSceneId !== customEvent.detail.sceneId) return;
      if (exitPendingRef.current) return;

      exitPendingRef.current = true;

      window.dispatchEvent(
        new CustomEvent(INTERACTION_CONFIG.events.returnToCorridor)
      );

      requestAnimationFrame(() => {
        exitFrameRef.current = requestAnimationFrame(() => {
          setActiveSceneId(null);
          exitPendingRef.current = false;
          exitFrameRef.current = null;
        });
      });
    };

    const handleEnterArchive = () => {
      setIsArchiveActive(true);
    };

    const handleExitArchive = () => {
      setIsArchiveActive(false);
      setIsArchiveMenuOpen(false);
    };

    const handleMenuState = (event: Event) => {
      const customEvent = event as CustomEvent<{ open: boolean }>;
      setIsArchiveMenuOpen(customEvent.detail.open);
    };

    window.addEventListener(INTERACTION_CONFIG.events.enterScene, handleEnterScene);
    window.addEventListener(INTERACTION_CONFIG.events.exitScene, handleExitScene);
    window.addEventListener(INTERACTION_CONFIG.events.enterArchive, handleEnterArchive);
    window.addEventListener(INTERACTION_CONFIG.events.exitArchive, handleExitArchive);
    window.addEventListener("archive-menu-state", handleMenuState);

    return () => {
      window.removeEventListener(INTERACTION_CONFIG.events.enterScene, handleEnterScene);
      window.removeEventListener(INTERACTION_CONFIG.events.exitScene, handleExitScene);
      window.removeEventListener(INTERACTION_CONFIG.events.enterArchive, handleEnterArchive);
      window.removeEventListener(INTERACTION_CONFIG.events.exitArchive, handleExitArchive);
      window.removeEventListener("archive-menu-state", handleMenuState);

      if (exitFrameRef.current !== null) {
        cancelAnimationFrame(exitFrameRef.current);
        exitFrameRef.current = null;
      }
    };
  }, [activeSceneId, scenes]);

  return (
    <>
      <Canvas
        shadows={profile.shadows}
        dpr={profile.dpr}
        camera={{
          position: [0, 2, 12],
          fov: 75,
          near: 0.1,
          far: 100,
        }}
      >
        <color attach="background" args={["#100b08"]} />

        <PerformanceMonitor />

        <HotelLighting isRoomActive={activeSceneId !== null} />

        <Physics
          gravity={[0, -9.81, 0]}
          timeStep={1 / 60}
          interpolate
        >
          {!isArchiveActive && activeSceneId === null && (
            <HotelCorridor scenes={scenes} />
          )}

          {isArchiveActive && (
            <>
              <ArchiveColliders />

              <group position={[0, 0, -25]}>
                <ArchiveHall selectedScene={selectedScene} />
              </group>
            </>
          )}

          {scenes.map((scene) => (
            <Room
              key={scene.id}
              config={scene}
              isActive={activeSceneId === scene.id}
            />
          ))}

          <Player
            scenes={scenes}
            activeSceneId={activeSceneId}
            sceneDoorOpen={isSceneDoorOpen}
          />
        </Physics>

        <FirstPersonControls enabled={!isArchiveMenuOpen} />
      </Canvas>

      <PerformanceOverlay />
      <ArchiveMenu />
    </>
  );
}
