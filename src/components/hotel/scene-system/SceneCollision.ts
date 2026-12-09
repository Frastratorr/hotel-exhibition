
import * as THREE from "three";
import type { SceneAnalysis } from "./SceneAnalyzer";
import type { NormalizedScene } from "./SceneNormalizer";
import type { ScenePlacementResult } from "./ScenePlacement";

export type SceneColliderData = {
  id: string;
  position: [number, number, number];
  args: [number, number, number];
  rotation: [number, number, number];
};

const MIN_COMPONENT_SIZE = 0.12;
const MAX_SCENE_RATIO = 0.72;
const MIN_TRIANGLES = 4;

export function createSceneCollisions(
  analysis: SceneAnalysis,
  normalized: NormalizedScene,
  placement: ScenePlacementResult
): SceneColliderData[] {
  const placementRotation = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(0, 1, 0),
    placement.rotationY
  );

  const placementMatrix = new THREE.Matrix4().compose(
    new THREE.Vector3(...placement.position),
    placementRotation,
    new THREE.Vector3(1, 1, 1)
  );

  const normalizationMatrix = new THREE.Matrix4().compose(
    new THREE.Vector3(...normalized.offset),
    new THREE.Quaternion(),
    new THREE.Vector3(
      normalized.scale,
      normalized.scale,
      normalized.scale
    )
  );

  const sceneSize = normalized.normalizedDimensions;
  const result: SceneColliderData[] = [];

  for (const part of analysis.geometryParts) {
    if (part.triangleCount < MIN_TRIANGLES) continue;

    const localBounds = new THREE.Box3(
      new THREE.Vector3(...part.localBounds.min),
      new THREE.Vector3(...part.localBounds.max)
    );

    const localSize = new THREE.Vector3();
    const localCenter = new THREE.Vector3();

    localBounds.getSize(localSize);
    localBounds.getCenter(localCenter);

    const objectMatrix = new THREE.Matrix4().fromArray(
      part.matrixWorld
    );

    const finalMatrix = new THREE.Matrix4()
      .multiplyMatrices(normalizationMatrix, objectMatrix);

    finalMatrix.premultiply(placementMatrix);

    const position = new THREE.Vector3();
    const rotation = new THREE.Quaternion();
    const scale = new THREE.Vector3();

    finalMatrix.decompose(position, rotation, scale);

    const colliderCenter = localCenter
      .clone()
      .applyMatrix4(finalMatrix);

    const halfExtents = new THREE.Vector3(
      localSize.x * Math.abs(scale.x) * 0.5,
      localSize.y * Math.abs(scale.y) * 0.5,
      localSize.z * Math.abs(scale.z) * 0.5
    );

    const dimensions = halfExtents.clone().multiplyScalar(2);

    if (
      dimensions.x < MIN_COMPONENT_SIZE ||
      dimensions.y < MIN_COMPONENT_SIZE ||
      dimensions.z < MIN_COMPONENT_SIZE
    ) {
      continue;
    }

    const ratios = [
      dimensions.x / sceneSize.width,
      dimensions.y / sceneSize.height,
      dimensions.z / sceneSize.depth,
    ];

    if (ratios.some((ratio) => ratio > MAX_SCENE_RATIO)) {
      continue;
    }

    const euler = new THREE.Euler().setFromQuaternion(
      rotation,
      "XYZ"
    );

    result.push({
      id: part.id,
      position: [
        colliderCenter.x,
        colliderCenter.y,
        colliderCenter.z,
      ],
      args: [
        halfExtents.x,
        halfExtents.y,
        halfExtents.z,
      ],
      rotation: [euler.x, euler.y, euler.z],
    });
  }

  return result;
}
