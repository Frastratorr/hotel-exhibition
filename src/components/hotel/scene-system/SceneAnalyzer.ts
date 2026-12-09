
import * as THREE from "three";

export type SceneGeometryPart = {
  id: string;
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
  localBounds: {
    min: [number, number, number];
    max: [number, number, number];
  };
  matrixWorld: number[];
  triangleCount: number;
};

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
  geometryParts: SceneGeometryPart[];
};

class UnionFind {
  private parent: Int32Array;
  private rank: Uint8Array;

  constructor(size: number) {
    this.parent = new Int32Array(size);
    this.rank = new Uint8Array(size);

    for (let i = 0; i < size; i++) {
      this.parent[i] = i;
    }
  }

  find(value: number): number {
    if (this.parent[value] !== value) {
      this.parent[value] = this.find(this.parent[value]);
    }

    return this.parent[value];
  }

  union(a: number, b: number) {
    const rootA = this.find(a);
    const rootB = this.find(b);

    if (rootA === rootB) return;

    if (this.rank[rootA] < this.rank[rootB]) {
      this.parent[rootA] = rootB;
      return;
    }

    if (this.rank[rootA] > this.rank[rootB]) {
      this.parent[rootB] = rootA;
      return;
    }

    this.parent[rootB] = rootA;
    this.rank[rootA]++;
  }
}

function getGeometryComponents(
  object: THREE.Mesh
): SceneGeometryPart[] {
  const geometry = object.geometry;
  const position = geometry.getAttribute("position");

  if (!position || position.count < 3) return [];

  const index = geometry.getIndex();
  const vertexCount = position.count;
  const triangleCount = index
    ? Math.floor(index.count / 3)
    : Math.floor(vertexCount / 3);

  if (triangleCount === 0) return [];

  const unionFind = new UnionFind(vertexCount);
  const positionMap = new Map<string, number>();
  const tolerance = 0.00001;

  for (let i = 0; i < vertexCount; i++) {
    const x = Math.round(position.getX(i) / tolerance);
    const y = Math.round(position.getY(i) / tolerance);
    const z = Math.round(position.getZ(i) / tolerance);

    const key = `${x},${y},${z}`;
    const existing = positionMap.get(key);

    if (existing !== undefined) {
      unionFind.union(i, existing);
    } else {
      positionMap.set(key, i);
    }
  }

  const getVertexIndex = (triangleIndex: number) =>
    index ? index.getX(triangleIndex) : triangleIndex;

  for (let i = 0; i < triangleCount; i++) {
    const a = getVertexIndex(i * 3);
    const b = getVertexIndex(i * 3 + 1);
    const c = getVertexIndex(i * 3 + 2);

    unionFind.union(a, b);
    unionFind.union(b, c);
  }

  const components = new Map<
    number,
    {
      localBounds: THREE.Box3;
      worldBounds: THREE.Box3;
      triangleCount: number;
    }
  >();

  const localPosition = new THREE.Vector3();
  const worldPosition = new THREE.Vector3();

  for (let i = 0; i < triangleCount; i++) {
    const a = getVertexIndex(i * 3);
    const b = getVertexIndex(i * 3 + 1);
    const c = getVertexIndex(i * 3 + 2);

    const root = unionFind.find(a);

    let component = components.get(root);

    if (!component) {
      component = {
        localBounds: new THREE.Box3().makeEmpty(),
        worldBounds: new THREE.Box3().makeEmpty(),
        triangleCount: 0,
      };

      components.set(root, component);
    }

    component.triangleCount++;

    for (const vertexIndex of [a, b, c]) {
      localPosition.fromBufferAttribute(position, vertexIndex);

      worldPosition
        .copy(localPosition)
        .applyMatrix4(object.matrixWorld);

      component.localBounds.expandByPoint(localPosition);
      component.worldBounds.expandByPoint(worldPosition);
    }
  }

  const result: SceneGeometryPart[] = [];
  let componentIndex = 0;

  for (const component of components.values()) {
    if (component.worldBounds.isEmpty()) continue;

    const size = new THREE.Vector3();
    const center = new THREE.Vector3();

    component.worldBounds.getSize(size);
    component.worldBounds.getCenter(center);

    result.push({
      id: `${object.uuid}:${componentIndex++}`,
      bounds: {
        min: [
          component.worldBounds.min.x,
          component.worldBounds.min.y,
          component.worldBounds.min.z,
        ],
        max: [
          component.worldBounds.max.x,
          component.worldBounds.max.y,
          component.worldBounds.max.z,
        ],
      },
      dimensions: {
        width: size.x,
        height: size.y,
        depth: size.z,
      },
      center: [center.x, center.y, center.z],
      localBounds: {
        min: [
          component.localBounds.min.x,
          component.localBounds.min.y,
          component.localBounds.min.z,
        ],
        max: [
          component.localBounds.max.x,
          component.localBounds.max.y,
          component.localBounds.max.z,
        ],
      },
      matrixWorld: object.matrixWorld.toArray(),
      triangleCount: component.triangleCount,
    });
  }

  return result;
}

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
  const geometryParts: SceneGeometryPart[] = [];

  root.traverse((object) => {
    objectCount++;

    if (!(object instanceof THREE.Mesh)) return;

    meshCount++;

    const geometry = object.geometry;
    const index = geometry.getIndex();
    const position = geometry.getAttribute("position");

    const meshTriangleCount = index
      ? Math.floor(index.count / 3)
      : position
        ? Math.floor(position.count / 3)
        : 0;

    triangleCount += meshTriangleCount;

    const meshMaterials = Array.isArray(object.material)
      ? object.material
      : [object.material];

    meshMaterials.forEach((material) => {
      materials.add(material);
    });

    geometryParts.push(...getGeometryComponents(object));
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
    geometryParts,
  };
}
