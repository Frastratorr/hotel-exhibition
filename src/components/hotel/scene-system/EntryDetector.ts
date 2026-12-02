
import * as THREE from "three";
import type { SceneAnalysis } from "./SceneAnalyzer";

export type EntrySide = "minX" | "maxX" | "minZ" | "maxZ";

export type EntryDetection = {
  side: EntrySide;
  position: [number, number, number];
  inwardDirection: [number, number, number];
  confidence: number;
  scores: Record<EntrySide, number>;
  detected: boolean;
};

type SideConfig = {
  side: EntrySide;
  origin: (a: number, y: number) => THREE.Vector3;
  direction: THREE.Vector3;
  position: (a: number) => [number, number, number];
};

export function detectEntry(
  root: THREE.Object3D,
  analysis: SceneAnalysis
): EntryDetection {
  if (analysis.isEmpty) {
    throw new Error("Cannot detect entry in an empty scene");
  }

  root.updateMatrixWorld(true);

  const [minX, minY, minZ] = analysis.bounds.min;
  const [maxX, maxY, maxZ] = analysis.bounds.max;

  const width = maxX - minX;
  const height = maxY - minY;
  const depth = maxZ - minZ;

  const largestDimension = Math.max(width, height, depth);
  const rayLength = largestDimension * 1.5;
  const openThreshold = Math.max(0.75, largestDimension * 0.03);

  const meshes: THREE.Mesh[] = [];

  root.traverse((object) => {
    if (object instanceof THREE.Mesh && object.visible) {
      meshes.push(object);
    }
  });

  const originalSides = new Map<THREE.Material, THREE.Side>();

  meshes.forEach((mesh) => {
    const materials = Array.isArray(mesh.material)
      ? mesh.material
      : [mesh.material];

    materials.forEach((material) => {
      if (!originalSides.has(material)) {
        originalSides.set(material, material.side);
        material.side = THREE.DoubleSide;
      }
    });
  });

  const sides: SideConfig[] = [
    {
      side: "minX",
      origin: (z, y) => new THREE.Vector3(minX - 0.05, y, z),
      direction: new THREE.Vector3(1, 0, 0),
      position: (z) => [minX, minY, z],
    },
    {
      side: "maxX",
      origin: (z, y) => new THREE.Vector3(maxX + 0.05, y, z),
      direction: new THREE.Vector3(-1, 0, 0),
      position: (z) => [maxX, minY, z],
    },
    {
      side: "minZ",
      origin: (x, y) => new THREE.Vector3(x, y, minZ - 0.05),
      direction: new THREE.Vector3(0, 0, 1),
      position: (x) => [x, minY, minZ],
    },
    {
      side: "maxZ",
      origin: (x, y) => new THREE.Vector3(x, y, maxZ + 0.05),
      direction: new THREE.Vector3(0, 0, -1),
      position: (x) => [x, minY, maxZ],
    },
  ];

  const raycaster = new THREE.Raycaster();
  raycaster.near = 0;
  raycaster.far = rayLength;

  const scores: Record<EntrySide, number> = {
    minX: 0,
    maxX: 0,
    minZ: 0,
    maxZ: 0,
  };

  const positions: Record<EntrySide, [number, number, number]> = {
    minX: [minX, minY, (minZ + maxZ) / 2],
    maxX: [maxX, minY, (minZ + maxZ) / 2],
    minZ: [(minX + maxX) / 2, minY, minZ],
    maxZ: [(minX + maxX) / 2, minY, maxZ],
  };

  const samples = 9;
  const heights = [0.2, 0.45, 0.7];

  try {
    sides.forEach((sideConfig) => {
      const isXSide =
        sideConfig.side === "minX" ||
        sideConfig.side === "maxX";

      const spanMin = isXSide ? minZ : minX;
      const spanMax = isXSide ? maxZ : maxX;

      let openCount = 0;
      let totalCount = 0;
      const openPositions: number[] = [];

      for (let i = 0; i < samples; i++) {
        const t = (i + 0.5) / samples;
        const along = THREE.MathUtils.lerp(spanMin, spanMax, t);

        let sampleOpen = 0;

        heights.forEach((heightFactor) => {
          const y = minY + height * heightFactor;
          const origin = sideConfig.origin(along, y);

          raycaster.set(origin, sideConfig.direction);

          const intersections = raycaster.intersectObjects(
            meshes,
            false
          );

          const firstHit = intersections[0];
          const isOpen =
            !firstHit || firstHit.distance > openThreshold;

          totalCount++;

          if (isOpen) {
            openCount++;
            sampleOpen++;
          }
        });

        if (sampleOpen >= 2) {
          openPositions.push(along);
        }
      }

      scores[sideConfig.side] =
        totalCount > 0 ? openCount / totalCount : 0;

      if (openPositions.length > 0) {
        const average =
          openPositions.reduce((sum, value) => sum + value, 0) /
          openPositions.length;

        positions[sideConfig.side] =
          sideConfig.position(average);
      }
    });
  } finally {
    originalSides.forEach((side, material) => {
      material.side = side;
    });
  }

  const bestSide = sides.reduce((best, current) =>
    scores[current.side] > scores[best.side] ? current : best
  );

  const confidence = scores[bestSide.side];

  return {
    side: bestSide.side,
    position: positions[bestSide.side],
    inwardDirection: [
      bestSide.direction.x,
      bestSide.direction.y,
      bestSide.direction.z,
    ],
    confidence,
    scores,
    detected: confidence >= 0.35,
  };
}
