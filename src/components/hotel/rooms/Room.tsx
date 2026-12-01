
"use client";

import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { RigidBody } from "@react-three/rapier";
import * as THREE from "three";

export default function Room() {
  const { scene } = useGLTF("/models/room.glb");

  const model = useMemo(() => {
    const clone = scene.clone(true);

    clone.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }

      if (object instanceof THREE.SpotLight) {
        const target = new THREE.Object3D();

        object.target = target;
        object.add(target);

        target.position.set(0, 0, -1);
        target.updateMatrix();

        object.updateMatrix();
      }
    });

    clone.updateMatrixWorld(true);

    return clone;
  }, [scene]);

  return (
    <RigidBody type="fixed" colliders="trimesh">
      <primitive
        object={model}
        position={[8.75, 0, 1]}
        scale={0.125}
      />
    </RigidBody>
  );
}

useGLTF.preload("/models/room.glb");
