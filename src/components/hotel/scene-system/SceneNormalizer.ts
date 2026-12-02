
import * as THREE from "three";
import type { SceneAnalysis } from "./SceneAnalyzer";

export type NormalizationOptions = {
  targetSize?: number;
  alignToFloor?: boolean;
  centerHorizontally?: boolean;
};

export type NormalizedScene = {
  scene: THREE.Group;
  originalAnalysis: SceneAnalysis;
  scale: number;
  offset: [number, number, number];
  normalizedDimensions: {
    width: number;
    height: number;
    depth: number;
  };
};

export function normalizeScene(
  source: THREE.Object3D,
  analysis: SceneAnalysis,
  options: NormalizationOptions = {}
): NormalizedScene {
  const {
    targetSize = 10,
    alignToFloor = true,
    centerHorizontally = true,
  } = options;

  if (analysis.isEmpty) {
    throw new Error("Cannot normalize an empty scene");
  }

  const largestDimension = Math.max(
    analysis.dimensions.width,
    analysis.dimensions.height,
    analysis.dimensions.depth
  );

  if (largestDimension <= 0) {
    throw new Error("Scene has invalid dimensions");
  }

  const scale = targetSize / largestDimension;

  const offsetX = centerHorizontally
    ? -analysis.center[0] * scale
    : 0;

  const offsetZ = centerHorizontally
    ? -analysis.center[2] * scale
    : 0;

  const offsetY = alignToFloor
    ? -analysis.bounds.min[1] * scale
    : -analysis.center[1] * scale;

  const normalized = new THREE.Group();
  const model = source.clone(true);

  model.position.set(0, 0, 0);
  model.scale.setScalar(scale);

  const correction = new THREE.Group();
  correction.position.set(offsetX, offsetY, offsetZ);
  correction.add(model);

  normalized.add(correction);
  normalized.updateMatrixWorld(true);

  return {
    scene: normalized,
    originalAnalysis: analysis,
    scale,
    offset: [offsetX, offsetY, offsetZ],
    normalizedDimensions: {
      width: analysis.dimensions.width * scale,
      height: analysis.dimensions.height * scale,
      depth: analysis.dimensions.depth * scale,
    },
  };
}
