
import * as THREE from "three";

export type SceneAnalysis = {
  bounds: {
    min: [number, number, number];
    max: [number, number, number];
  };
  dimensions: {
    width: number;
    height: number;
    depth: number;
  };
  center: [number, number, number];
  objectCount: number;
  meshCount: number;
  triangleCount: number;
  materialCount: number;
  isEmpty: boolean;
};

export function analyzeScene(root: THREE.Object3D): SceneAnalysis {
  root.updateMatrixWorld(true);

  const bounds = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();

  bounds.getSize(size);
  bounds.getCenter(center);

  let objectCount = 0;
  let meshCount = 0;
  let triangleCount = 0;

  const materials = new Set<THREE.Material>();

  root.traverse((object) => {
    objectCount++;

    if (!(object instanceof THREE.Mesh)) return;

    meshCount++;

    const geometry = object.geometry;
    const position = geometry.getAttribute("position");

    if (geometry.index) {
      triangleCount += geometry.index.count / 3;
    } else if (position) {
      triangleCount += position.count / 3;
    }

    const meshMaterials = Array.isArray(object.material)
      ? object.material
      : [object.material];

    meshMaterials.forEach((material) => {
      materials.add(material);
    });
  });

  const isEmpty = bounds.isEmpty();

  return {
    bounds: {
      min: isEmpty
        ? [0, 0, 0]
        : [bounds.min.x, bounds.min.y, bounds.min.z],
      max: isEmpty
        ? [0, 0, 0]
        : [bounds.max.x, bounds.max.y, bounds.max.z],
    },
    dimensions: {
      width: size.x,
      height: size.y,
      depth: size.z,
    },
    center: [center.x, center.y, center.z],
    objectCount,
    meshCount,
    triangleCount,
    materialCount: materials.size,
    isEmpty,
  };
}
