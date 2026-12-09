
"use client";

import { useEffect, useMemo, useState } from "react";
import type { RegisteredScene } from "../../../scene-system/SceneRegistry";

export type ExhibitionSort = "default" | "az" | "za";

export function useExhibitions(
  search: string,
  sort: ExhibitionSort = "default"
) {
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
          const normalizedScenes = result
            .filter(
              (scene: RegisteredScene) =>
                scene &&
                typeof scene.id === "string" &&
                typeof scene.title === "string" &&
                typeof scene.creatorId === "string" &&
                scene.status === "published"
            )
            .map((scene: RegisteredScene) => ({
              ...scene,
              description: scene.description ?? "",
              tags: Array.isArray(scene.tags)
                ? scene.tags
                    .filter(
                      (tag): tag is string =>
                        typeof tag === "string"
                    )
                    .map((tag) => tag.trim().toLowerCase())
                    .filter(Boolean)
                : [],
            }));

          setScenes(normalizedScenes);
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

    let result = scenes.filter((scene) => {
      const searchableValues = [
        scene.title,
        scene.description ?? "",
        scene.id,
        scene.creatorId,
        ...(scene.tags ?? []),
      ];

      return searchableValues.some((value) =>
        value.toLowerCase().includes(query)
      );
    });

    if (sort === "az") {
      result = [...result].sort((a, b) =>
        a.title.localeCompare(b.title)
      );
    }

    if (sort === "za") {
      result = [...result].sort((a, b) =>
        b.title.localeCompare(a.title)
      );
    }

    return result;
  }, [scenes, search, sort]);

  return {
    scenes,
    filteredScenes,
    loading,
    error,
  };
}
