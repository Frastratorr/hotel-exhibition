
"use client";

import { useState } from "react";
import type { RegisteredScene } from "../../../scene-system/SceneRegistry";

export function useExhibitionSelection(scenes: RegisteredScene[]) {
  const [selectedSceneId, setSelectedSceneId] = useState<string | null>(null);
  const [viewedSceneId, setViewedSceneId] = useState<string | null>(null);

  const selectedScene = scenes.find(
    (scene) => scene.id === selectedSceneId
  );

  const viewedScene = scenes.find(
    (scene) => scene.id === viewedSceneId
  );

  const selectScene = (scene: RegisteredScene) => {
    setSelectedSceneId(scene.id);

    window.dispatchEvent(
      new CustomEvent("archive-scene-selected", {
        detail: { scene },
      })
    );
  };

  const viewScene = (sceneId: string) => {
    setViewedSceneId(sceneId);
  };

  const closeDetails = () => {
    setViewedSceneId(null);
  };

  return {
    selectedScene,
    viewedScene,
    selectedSceneId,
    selectScene,
    viewScene,
    closeDetails,
  };
}
