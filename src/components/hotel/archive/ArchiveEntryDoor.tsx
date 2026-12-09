
"use client";

import { useEffect, useRef, useState } from "react";
import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

function ArchiveDoorLeaf({ left }: { left: boolean }) {
  const centerX = left ? 0.5 : -0.5;
  const handleX = left ? 0.88 : -0.88;

  return (
    <>
      <mesh position={[centerX, 1.5, 0]}>
        <boxGeometry args={[1, 3, 0.16]} />
        <meshStandardMaterial color="#24150f" roughness={0.42} metalness={0.12} />
      </mesh>

      {[-1, 1].map((face) => (
        <group key={face}>
          <mesh position={[centerX, 1.5, face * 0.095]}>
            <boxGeometry args={[0.82, 2.78, 0.035]} />
            <meshStandardMaterial color="#69452d" roughness={0.5} />
          </mesh>

          <mesh position={[centerX, 1.5, face * 0.12]}>
            <boxGeometry args={[0.68, 2.62, 0.025]} />
            <meshStandardMaterial color="#382318" roughness={0.48} />
          </mesh>

          {[0.82, 2.18].map((y) => (
            <group key={y}>
              <mesh position={[centerX, y, face * 0.14]}>
                <boxGeometry args={[0.55, 0.95, 0.035]} />
                <meshStandardMaterial color="#503322" roughness={0.42} />
              </mesh>

              <mesh position={[centerX, y, face * 0.165]}>
                <boxGeometry args={[0.43, 0.82, 0.025]} />
                <meshStandardMaterial color="#291910" roughness={0.4} />
              </mesh>
            </group>
          ))}

          {[0.22, 2.78].map((y) => (
            <mesh key={y} position={[centerX, y, face * 0.15]}>
              <boxGeometry args={[0.78, 0.055, 0.035]} />
              <meshStandardMaterial color="#c19a5c" metalness={0.8} roughness={0.25} />
            </mesh>
          ))}

          {[-1.25, -0.55, 0.55, 1.25].map((y) => (
            <mesh key={y} position={[handleX, 1.5 + y, face * 0.15]}>
              <sphereGeometry args={[0.035, 12, 12]} />
              <meshStandardMaterial color="#d9b675" metalness={0.9} roughness={0.2} />
            </mesh>
          ))}

          <mesh position={[handleX, 1.5, face * 0.17]}>
            <boxGeometry args={[0.12, 0.38, 0.035]} />
            <meshStandardMaterial color="#b58a4d" metalness={0.9} roughness={0.2} />
          </mesh>

          <mesh position={[handleX, 1.5, face * 0.205]}>
            <sphereGeometry args={[0.065, 20, 20]} />
            <meshStandardMaterial color="#e0bd79" metalness={0.95} roughness={0.15} />
          </mesh>
        </group>
      ))}
    </>
  );
}

export default function ArchiveEntryDoor() {
  const { camera } = useThree();

  const leftDoor = useRef<THREE.Group>(null);
  const rightDoor = useRef<THREE.Group>(null);
  const cameraWorldPosition = useRef(new THREE.Vector3());

  const [isOpen, setIsOpen] = useState(false);
  const [isNear, setIsNear] = useState(false);

  const isOpenRef = useRef(false);
  const isNearRef = useRef(false);

  useEffect(() => {
    isOpenRef.current = isOpen;

    window.dispatchEvent(
      new CustomEvent("hotel-door-state", {
        detail: {
          id: "ARCHIVE-ENTRY",
          doorId: "ARCHIVE-ENTRY",
          open: isOpen,
        },
      })
    );
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "KeyE" || event.repeat) return;
      if (!isNearRef.current) return;

      setIsOpen((previous) => !previous);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useFrame((_, delta) => {
    camera.getWorldPosition(cameraWorldPosition.current);

    const distance = Math.sqrt(
      cameraWorldPosition.current.x ** 2 +
      (cameraWorldPosition.current.z + 16.18) ** 2
    );

    const near = distance < 3;

    if (near !== isNearRef.current) {
      isNearRef.current = near;
      setIsNear(near);
    }

    const targetAngle = isOpenRef.current ? Math.PI / 2 : 0;

    if (leftDoor.current) {
      leftDoor.current.rotation.y = THREE.MathUtils.damp(
        leftDoor.current.rotation.y,
        targetAngle,
        5,
        delta
      );
    }

    if (rightDoor.current) {
      rightDoor.current.rotation.y = THREE.MathUtils.damp(
        rightDoor.current.rotation.y,
        -targetAngle,
        5,
        delta
      );
    }
  });

  return (
    <group position={[0, 0, 8.82]}>
      <mesh position={[-1.06, 1.5, 0]}>
        <boxGeometry args={[0.2, 3.25, 0.42]} />
        <meshStandardMaterial
          color="#c19a5c"
          metalness={0.8}
          roughness={0.25}
          emissive="#6b421d"
          emissiveIntensity={0.25}
        />
      </mesh>

      <mesh position={[1.06, 1.5, 0]}>
        <boxGeometry args={[0.2, 3.25, 0.42]} />
        <meshStandardMaterial
          color="#c19a5c"
          metalness={0.8}
          roughness={0.25}
          emissive="#6b421d"
          emissiveIntensity={0.25}
        />
      </mesh>

      <mesh position={[0, 3.12, 0]}>
        <boxGeometry args={[2.3, 0.2, 0.42]} />
        <meshStandardMaterial
          color="#c19a5c"
          metalness={0.8}
          roughness={0.25}
          emissive="#6b421d"
          emissiveIntensity={0.25}
        />
      </mesh>

      <mesh position={[-0.94, 1.5, -0.25]}>
        <boxGeometry args={[0.035, 2.95, 0.035]} />
        <meshStandardMaterial color="#e0bd79" metalness={0.9} />
      </mesh>

      <mesh position={[0.94, 1.5, -0.25]}>
        <boxGeometry args={[0.035, 2.95, 0.035]} />
        <meshStandardMaterial color="#e0bd79" metalness={0.9} />
      </mesh>

      <group ref={leftDoor} position={[-1, 0, 0]}>
        <ArchiveDoorLeaf left />
      </group>

      <group ref={rightDoor} position={[1, 0, 0]}>
        <ArchiveDoorLeaf left={false} />
      </group>

      <group position={[0, 1.5, -0.34]} visible={isNear}>
        <mesh position={[-1.03, 0, 0]}>
          <boxGeometry args={[0.045, 3.05, 0.045]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>

        <mesh position={[1.03, 0, 0]}>
          <boxGeometry args={[0.045, 3.05, 0.045]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>

        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[2.1, 0.045, 0.045]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
      </group>

      <pointLight
        position={[0, 3.25, -0.35]}
        color="#ffbd78"
        intensity={2.5}
        distance={4}
      />

      {isNear && (
        <Html
          position={[0, 2.3, -0.45]}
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
          PRESS E TO {isOpen ? "CLOSE" : "OPEN"}
        </Html>
      )}
    </group>
  );
}
