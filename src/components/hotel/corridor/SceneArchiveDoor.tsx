
"use client";

import { useEffect, useRef, useState } from "react";
import { Html, Text } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

function DoorLeaf({ left }: { left: boolean }) {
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
              <meshStandardMaterial
                color="#c19a5c"
                metalness={0.8}
                roughness={0.25}
              />
            </mesh>
          ))}

          {[-1.25, -0.55, 0.55, 1.25].map((y) => (
            <mesh key={y} position={[handleX, 1.5 + y, face * 0.15]}>
              <sphereGeometry args={[0.035, 12, 12]} />
              <meshStandardMaterial
                color="#d9b675"
                metalness={0.9}
                roughness={0.2}
              />
            </mesh>
          ))}

          <mesh position={[handleX, 1.5, face * 0.17]}>
            <boxGeometry args={[0.12, 0.38, 0.035]} />
            <meshStandardMaterial
              color="#b58a4d"
              metalness={0.9}
              roughness={0.2}
            />
          </mesh>

          <mesh position={[handleX, 1.5, face * 0.205]}>
            <sphereGeometry args={[0.065, 20, 20]} />
            <meshStandardMaterial
              color="#e0bd79"
              metalness={0.95}
              roughness={0.15}
            />
          </mesh>
        </group>
      ))}
    </>
  );
}

export default function SceneArchiveDoor() {
  const { camera } = useThree();

  const leftDoor = useRef<THREE.Group>(null);
  const rightDoor = useRef<THREE.Group>(null);
  const prompt = useRef<HTMLDivElement>(null);

  const cameraWorldPosition = useRef(new THREE.Vector3());

  const [isOpen, setIsOpen] = useState(false);
  const [isNear, setIsNear] = useState(false);

  const isNearRef = useRef(false);
  const isOpenRef = useRef(false);

  useEffect(() => {
    isOpenRef.current = isOpen;

    window.dispatchEvent(
      new CustomEvent("hotel-door-state", {
        detail: {
          id: "ARCHIVE-ENTRY",
          open: isOpen,
        },
      })
    );
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "KeyE" || event.repeat) return;
      if (!isNearRef.current) return;

      setIsOpen((current) => !current);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useFrame((_, delta) => {
    camera.getWorldPosition(cameraWorldPosition.current);

    const distance = Math.hypot(
      cameraWorldPosition.current.x,
      cameraWorldPosition.current.z + 14.9
    );

    const near = distance < 2.5;

    if (near !== isNearRef.current) {
      isNearRef.current = near;
      setIsNear(near);
    }

    const leftTarget = isOpenRef.current ? Math.PI / 2 : 0;
    const rightTarget = isOpenRef.current ? -Math.PI / 2 : 0;

    if (leftDoor.current) {
      leftDoor.current.rotation.y = THREE.MathUtils.damp(
        leftDoor.current.rotation.y,
        leftTarget,
        5,
        delta
      );
    }

    if (rightDoor.current) {
      rightDoor.current.rotation.y = THREE.MathUtils.damp(
        rightDoor.current.rotation.y,
        rightTarget,
        5,
        delta
      );
    }

    if (prompt.current) {
      prompt.current.style.opacity = near ? "1" : "0";
      prompt.current.style.transform = near
        ? "scale(1)"
        : "scale(0.85)";
    }
  });

  return (
    <group>
      <group position={[0, 3.2, -14.72]}>
        <mesh>
          <boxGeometry args={[1.8, 0.48, 0.09]} />
          <meshStandardMaterial
            color="#49301b"
            metalness={0.75}
            roughness={0.32}
          />
        </mesh>

        <mesh position={[0, 0, 0.052]}>
          <boxGeometry args={[1.7, 0.38, 0.018]} />
          <meshStandardMaterial
            color="#a17a4f"
            metalness={0.85}
            roughness={0.3}
          />
        </mesh>

        <mesh position={[0, 0, 0.065]}>
          <boxGeometry args={[1.62, 0.3, 0.012]} />
          <meshStandardMaterial color="#302016" roughness={0.55} />
        </mesh>

        <Text
          position={[0, 0, 0.09]}
          fontSize={0.14}
          color="#e2c58d"
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.12}
        >
          SCENE ARCHIVE
        </Text>

        <pointLight
          position={[0, 0.45, 0.3]}
          color="#ffca8a"
          intensity={2}
          distance={3}
        />
      </group>

      <group position={[0, 0, -14.9]}>
        <mesh position={[-1.06, 1.5, 0]}>
          <boxGeometry args={[0.16, 3.2, 0.38]} />
          <meshStandardMaterial
            color="#c19a5c"
            metalness={0.8}
            roughness={0.25}
            emissive="#6b421d"
            emissiveIntensity={0.25}
          />
        </mesh>

        <mesh position={[1.06, 1.5, 0]}>
          <boxGeometry args={[0.16, 3.2, 0.38]} />
          <meshStandardMaterial
            color="#c19a5c"
            metalness={0.8}
            roughness={0.25}
            emissive="#6b421d"
            emissiveIntensity={0.25}
          />
        </mesh>

        <mesh position={[0, 3.08, 0]}>
          <boxGeometry args={[2.2, 0.16, 0.38]} />
          <meshStandardMaterial
            color="#c19a5c"
            metalness={0.8}
            roughness={0.25}
            emissive="#6b421d"
            emissiveIntensity={0.25}
          />
        </mesh>

        <mesh position={[-0.94, 1.5, 0.22]}>
          <boxGeometry args={[0.035, 2.9, 0.035]} />
          <meshStandardMaterial color="#e0bd79" metalness={0.9} />
        </mesh>

        <mesh position={[0.94, 1.5, 0.22]}>
          <boxGeometry args={[0.035, 2.9, 0.035]} />
          <meshStandardMaterial color="#e0bd79" metalness={0.9} />
        </mesh>

        <group ref={leftDoor} position={[-0.95, 0, 0]}>
          <DoorLeaf left />
        </group>

        <group ref={rightDoor} position={[0.95, 0, 0]}>
          <DoorLeaf left={false} />
        </group>

        <pointLight
          position={[0, 3.15, 0.5]}
          color="#ffbd78"
          intensity={2.5}
          distance={4}
        />
      </group>

      <Html
        position={[0, 2, -14.55]}
        center
        distanceFactor={5}
        style={{
          pointerEvents: "none",
          width: "max-content",
        }}
      >
        <div
          ref={prompt}
          style={{
            padding: "8px 12px",
            background: "rgba(15, 12, 10, 0.94)",
            border: "1px solid #c19a5c",
            color: "#f0d7ad",
            fontFamily: "Arial, sans-serif",
            fontSize: "11px",
            letterSpacing: "1.5px",
            opacity: 0,
            transform: "scale(0.85)",
            transition: "opacity 180ms ease, transform 180ms ease",
            whiteSpace: "nowrap",
          }}
        >
          PRESS E TO {isOpen ? "CLOSE" : "OPEN"}
        </div>
      </Html>
    </group>
  );
}
