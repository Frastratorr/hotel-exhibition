
"use client";

import { useEffect, useMemo, useState } from "react";
import type { RegisteredScene } from "../../../scene-system/SceneRegistry";

export function useExhibitions(search: string) {
  const [scenes, setScenes] = useState<RegisteredScene[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadScenes() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/scenes/published");

        if (!response.ok) {
          throw new Error("Unable to load exhibitions.");
        }

        const data = await response.json();

        const result = Array.isArray(data)
          ? data
          : Array.isArray(data.scenes)
            ? data.scenes
            : [];

        if (!cancelled) {
          setScenes(
            result.filter(
              (scene: RegisteredScene) =>
                scene &&
                typeof scene.id === "string" &&
                typeof scene.title === "string" &&
                typeof scene.creatorId === "string" &&
                scene.status === "published"
            )
          );
        }
      } catch {
        if (!cancelled) {
          setError("Could not load the exhibition catalogue.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadScenes();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredScenes = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return scenes;

    return scenes.filter((scene) =>
      [scene.title, scene.id, scene.creatorId].some((value) =>
        value.toLowerCase().includes(query)
      )
    );
  }, [scenes, search]);

  return {
    scenes,
    filteredScenes,
    loading,
    error,
  };
}
