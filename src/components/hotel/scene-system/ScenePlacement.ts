
import * as THREE from "three";
import type { NormalizedScene } from "./SceneNormalizer";
import type { EntryDetection } from "./EntryDetector";

export type PlacementOptions = {
  targetPosition: [number, number, number];
  targetDirection: [number, number, number];
};

export type ScenePlacementResult = {
  position: [number, number, number];
  rotationY: number;
};

export function calculateScenePlacement(
  normalized: NormalizedScene,
  entry: EntryDetection,
  options: PlacementOptions
): ScenePlacementResult {
  if (!entry.detected) {
    throw new Error("Cannot place scene without a detected entry");
  }

  const localEntry = new THREE.Vector3(...entry.position)
    .multiplyScalar(normalized.scale)
    .add(new THREE.Vector3(...normalized.offset));

  const sourceDirection = new THREE.Vector3(
    ...entry.inwardDirection
  );

  const targetDirection = new THREE.Vector3(
    ...options.targetDirection
  );

  sourceDirection.y = 0;
  targetDirection.y = 0;

  sourceDirection.normalize();
  targetDirection.normalize();

  if (
    sourceDirection.lengthSq() === 0 ||
    targetDirection.lengthSq() === 0
  ) {
    throw new Error("Invalid entry direction");
  }

  const sourceAngle = Math.atan2(
    -sourceDirection.z,
    sourceDirection.x
  );

  const targetAngle = Math.atan2(
    -targetDirection.z,
    targetDirection.x
  );

  const rotationY = targetAngle - sourceAngle;

  localEntry.applyAxisAngle(
    new THREE.Vector3(0, 1, 0),
    rotationY
  );

  const target = new THREE.Vector3(
    ...options.targetPosition
  );

  const position = target.sub(localEntry);

  return {
    position: [position.x, position.y, position.z],
    rotationY,
  };
}
