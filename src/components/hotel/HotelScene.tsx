
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import FirstPersonControls from "./player/FirstPersonControls";
import { Physics } from "@react-three/rapier";
import HotelCorridor from "./corridor/HotelCorridor";
import ArchiveHall from "./archive/ArchiveHall";
import ArchiveMenu from "./archive/menu/ArchiveMenu";
import Room from "./rooms/Room";
import Player from "./player/Player";
import { INTERACTION_CONFIG } from "./interaction/interaction.config";
import {
  INITIAL_SCENE_REGISTRY,
  getPublishedScenes,
} from "./scene-system/SceneRegistry";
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

export default function HotelScene() {
  const [activeSceneId, setActiveSceneId] = useState<string | null>(null);
  const [isArchiveActive, setIsArchiveActive] = useState(false);
  const [isArchiveMenuOpen, setIsArchiveMenuOpen] = useState(false);

  const exitPendingRef = useRef(false);
  const exitFrameRef = useRef<number | null>(null);

  const { profile } = usePerformance();

  const scenes = useMemo(
    () => getPublishedScenes(INITIAL_SCENE_REGISTRY),
    []
  );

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
      const customEvent = event as CustomEvent<{
        open: boolean;
      }>;

      setIsArchiveMenuOpen(customEvent.detail.open);
    };

    window.addEventListener(
      INTERACTION_CONFIG.events.enterScene,
      handleEnterScene
    );

    window.addEventListener(
      INTERACTION_CONFIG.events.exitScene,
      handleExitScene
    );

    window.addEventListener(
      INTERACTION_CONFIG.events.enterArchive,
      handleEnterArchive
    );

    window.addEventListener(
      INTERACTION_CONFIG.events.exitArchive,
      handleExitArchive
    );

    window.addEventListener(
      "archive-menu-state",
      handleMenuState
    );

    return () => {
      window.removeEventListener(
        INTERACTION_CONFIG.events.enterScene,
        handleEnterScene
      );

      window.removeEventListener(
        INTERACTION_CONFIG.events.exitScene,
        handleExitScene
      );

      window.removeEventListener(
        INTERACTION_CONFIG.events.enterArchive,
        handleEnterArchive
      );

      window.removeEventListener(
        INTERACTION_CONFIG.events.exitArchive,
        handleExitArchive
      );

      window.removeEventListener(
        "archive-menu-state",
        handleMenuState
      );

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
            <HotelCorridor />
          )}

          {isArchiveActive && (
            <group position={[0, 0, -25]}>
              <ArchiveHall />
            </group>
          )}

          {scenes.map((scene) => (
            <Room
              key={scene.id}
              config={scene}
              isActive={activeSceneId === scene.id}
            />
          ))}

          <Player />
        </Physics>

        <FirstPersonControls enabled={!isArchiveMenuOpen} />
      </Canvas>

      <PerformanceOverlay />
      <ArchiveMenu />
    </>
  );
}
