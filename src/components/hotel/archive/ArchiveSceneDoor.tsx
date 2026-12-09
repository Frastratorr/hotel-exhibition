
"use client";

import { useEffect, useRef, useState } from "react";
import { Html, Text } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { INTERACTION_CONFIG } from "../interaction/interaction.config";
import { INITIAL_DOOR_REGISTRY } from "../scene-system/DoorRegistry";
import type { RegisteredScene } from "../scene-system/SceneRegistry";

type Props = {
  selectedScene: RegisteredScene | null;
};

function DoorLeaf() {
  return (
    <group>
      <mesh position={[1, 1.5, 0]}>
        <boxGeometry args={[2, 3, 0.16]} />
        <meshStandardMaterial color="#24150f" roughness={0.42} metalness={0.12} />
      </mesh>

      <mesh position={[1, 1.5, 0.1]}>
        <boxGeometry args={[1.82, 2.78, 0.035]} />
        <meshStandardMaterial color="#69452d" roughness={0.5} />
      </mesh>

      <mesh position={[1, 1.5, 0.13]}>
        <boxGeometry args={[1.68, 2.62, 0.025]} />
        <meshStandardMaterial color="#382318" roughness={0.48} />
      </mesh>

      {[0.82, 2.18].map((y) => (
        <group key={y}>
          <mesh position={[1, y, 0.15]}>
            <boxGeometry args={[1.45, 0.95, 0.035]} />
            <meshStandardMaterial color="#503322" roughness={0.42} />
          </mesh>

          <mesh position={[1, y, 0.18]}>
            <boxGeometry args={[1.28, 0.82, 0.025]} />
            <meshStandardMaterial color="#291910" roughness={0.4} />
          </mesh>
        </group>
      ))}

      {[0.22, 2.78].map((y) => (
        <mesh key={y} position={[1, y, 0.16]}>
          <boxGeometry args={[1.78, 0.055, 0.035]} />
          <meshStandardMaterial color="#c19a5c" metalness={0.8} roughness={0.25} />
        </mesh>
      ))}

      <mesh position={[1.72, 1.5, 0.18]}>
        <boxGeometry args={[0.12, 0.38, 0.035]} />
        <meshStandardMaterial color="#b58a4d" metalness={0.9} roughness={0.2} />
      </mesh>

      <mesh position={[1.72, 1.5, 0.22]}>
        <sphereGeometry args={[0.065, 20, 20]} />
        <meshStandardMaterial color="#e0bd79" metalness={0.95} roughness={0.15} />
      </mesh>

      <Text
        position={[1, 2.55, 0.22]}
        fontSize={0.17}
        color="#d9b675"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.08}
        maxWidth={1.7}
      >
        PERSONNEL ONLY
      </Text>
    </group>
  );
}

export default function ArchiveSceneDoor({ selectedScene }: Props) {
  const { camera } = useThree();

  const door = useRef<THREE.Group>(null);
  const cameraPosition = useRef(new THREE.Vector3());
  const previousZ = useRef<number | null>(null);
  const enteredScene = useRef(false);

  const [isOpen, setIsOpen] = useState(false);
  const [isNear, setIsNear] = useState(false);

  const isOpenRef = useRef(false);
  const isNearRef = useRef(false);

  useEffect(() => {
    isOpenRef.current = isOpen;

    window.dispatchEvent(
      new CustomEvent("archive-scene-door-state", {
        detail: { open: isOpen },
      })
    );
  }, [isOpen]);

  useEffect(() => {
    setIsOpen(false);
    enteredScene.current = false;
    previousZ.current = null;
  }, [selectedScene?.id]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "KeyE" || event.repeat) return;
      if (!isNearRef.current || !selectedScene) return;

      setIsOpen((previous) => !previous);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedScene]);

  useFrame((_, delta) => {
    camera.getWorldPosition(cameraPosition.current);

    const currentZ = cameraPosition.current.z;
    const distance = Math.sqrt(
      cameraPosition.current.x ** 2 +
      (currentZ + 33.82) ** 2
    );

    const near = distance < 3;

    if (near !== isNearRef.current) {
      isNearRef.current = near;
      setIsNear(near);
    }

    const oldZ = previousZ.current;

    if (
      oldZ !== null &&
      oldZ > -33.82 &&
      currentZ <= -33.82 &&
      Math.abs(cameraPosition.current.x) < 0.85 &&
      isOpenRef.current &&
      selectedScene &&
      !enteredScene.current
    ) {
      const sceneDoor = INITIAL_DOOR_REGISTRY.find(
        (item) => item.id === selectedScene.doorId
      );

      if (sceneDoor) {
        enteredScene.current = true;

        const spawnOffset = 2;
        const spawnX =
          sceneDoor.position[0] +
          (sceneDoor.side === "right" ? spawnOffset : -spawnOffset);

        window.dispatchEvent(
          new CustomEvent(INTERACTION_CONFIG.events.enterScene, {
            detail: {
              sceneId: selectedScene.id,
              doorId: sceneDoor.id,
              returnToArchive: true,
              spawn: {
                x: spawnX,
                y: 1,
                z: sceneDoor.position[2],
              },
            },
          })
        );
      }
    }

    previousZ.current = currentZ;

    const targetAngle = isOpenRef.current ? -Math.PI / 2 : 0;

    if (door.current) {
      door.current.rotation.y = THREE.MathUtils.damp(
        door.current.rotation.y,
        targetAngle,
        5,
        delta
      );
    }
  });

  return (
    <group position={[0, 0, -8.82]}>
      <mesh position={[-1.12, 1.5, 0]}>
        <boxGeometry args={[0.2, 3.25, 0.42]} />
        <meshStandardMaterial color="#c19a5c" metalness={0.8} roughness={0.25} />
      </mesh>

      <mesh position={[1.12, 1.5, 0]}>
        <boxGeometry args={[0.2, 3.25, 0.42]} />
        <meshStandardMaterial color="#c19a5c" metalness={0.8} roughness={0.25} />
      </mesh>

      <mesh position={[0, 3.12, 0]}>
        <boxGeometry args={[2.4, 0.2, 0.42]} />
        <meshStandardMaterial color="#c19a5c" metalness={0.8} roughness={0.25} />
      </mesh>

      <group ref={door} position={[-1, 0, 0]}>
        <DoorLeaf />
      </group>

      {isNear && (
        <Html
          position={[0, 2.3, 0.35]}
          center
          distanceFactor={6}
          style={{
            pointerEvents: "none",
            color: "#ffffff",
            background: "rgba(12, 10, 9, 0.94)",
            padding: "8px 14px",
            border: "1px solid rgba(255,255,255,0.9)",
            whiteSpace: "nowrap",
            fontSize: "12px",
            letterSpacing: "1px",
            fontFamily: "Arial, sans-serif",
          }}
        >
          {!selectedScene
            ? "SELECT AN EXHIBITION AT THE DESK"
            : `PRESS E TO ${isOpen ? "CLOSE" : "OPEN"}`}
        </Html>
      )}
    </group>
  );
}
