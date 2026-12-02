
"use client";

import { useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PointerLockControls } from "@react-three/drei";
import { Physics } from "@react-three/rapier";
import HotelCorridor from "./corridor/HotelCorridor";
import ArchiveHall from "./archive/ArchiveHall";
import Room from "./rooms/Room";
import Player from "./player/Player";
import { INTERACTION_CONFIG } from "./interaction/interaction.config";
import {
  INITIAL_SCENE_REGISTRY,
  getPublishedScenes,
} from "./scene-system/SceneRegistry";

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

      setActiveSceneId(customEvent.detail.sceneId);
    };

    const handleExitScene = (event: Event) => {
      const customEvent = event as CustomEvent<{
        sceneId: string;
        doorId: string;
      }>;

      if (activeSceneId !== customEvent.detail.sceneId) return;

      window.dispatchEvent(
        new CustomEvent(INTERACTION_CONFIG.events.returnToCorridor)
      );

      setActiveSceneId(null);
    };

    const handleEnterArchive = () => {
      setIsArchiveActive(true);
    };

    const handleExitArchive = () => {
      setIsArchiveActive(false);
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
    };
  }, [activeSceneId, scenes]);

  return (
    <Canvas
      shadows
      camera={{
        position: [0, 2, 12],
        fov: 75,
        near: 0.1,
        far: 100,
      }}
    >
      <color attach="background" args={["#100b08"]} />

      <HotelLighting isRoomActive={activeSceneId !== null} />

      <Physics gravity={[0, -9.81, 0]}>
        {!isArchiveActive && activeSceneId === null && <HotelCorridor />}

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

      <PointerLockControls />
    </Canvas>
  );
}
