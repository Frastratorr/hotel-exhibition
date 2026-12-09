
"use client";

import { useEffect, useRef, useState } from "react";
import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import ArchiveDesk from "./desk/ArchiveDesk";
import ArchiveDeskInteraction from "./desk/ArchiveDeskInteraction";
import * as THREE from "three";

function Bookshelf({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.8, 0]}>
        <boxGeometry args={[3, 3.6, 0.35]} />
        <meshStandardMaterial color="#302016" roughness={0.75} />
      </mesh>

      {[0.55, 1.25, 1.95, 2.65, 3.35].map((y) => (
        <mesh key={y} position={[0, y, 0.22]}>
          <boxGeometry args={[2.85, 0.09, 0.55]} />
          <meshStandardMaterial color="#a17a4f" roughness={0.5} />
        </mesh>
      ))}

      {Array.from({ length: 28 }, (_, i) => {
        const row = Math.floor(i / 7);
        const column = i % 7;
        const height = 0.35 + ((i * 7) % 4) * 0.07;

        return (
          <mesh
            key={i}
            position={[
              -1.2 + column * 0.4,
              0.75 + row * 0.7 + height / 2,
              0.27,
            ]}
          >
            <boxGeometry args={[0.27, height, 0.2]} />
            <meshStandardMaterial
              color={["#5b3024", "#293b35", "#80603a", "#25252b"][i % 4]}
              roughness={0.8}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function ArchiveColumn({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 2, 0]}>
        <cylinderGeometry args={[0.28, 0.34, 4, 16]} />
        <meshStandardMaterial color="#a18a70" roughness={0.85} />
      </mesh>

      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[0.85, 0.24, 0.85]} />
        <meshStandardMaterial color="#493326" roughness={0.7} />
      </mesh>

      <mesh position={[0, 4.05, 0]}>
        <boxGeometry args={[0.85, 0.2, 0.85]} />
        <meshStandardMaterial color="#493326" roughness={0.7} />
      </mesh>

      <mesh position={[0, 4.2, 0]}>
        <boxGeometry args={[0.65, 0.12, 0.65]} />
        <meshStandardMaterial color="#a17a4f" metalness={0.5} />
      </mesh>
    </group>
  );
}

function ArchiveDoorLeaf({ left }: { left: boolean }) {
  const centerX = left ? 0.5 : -0.5;
  const handleX = left ? 0.88 : -0.88;

  return (
    <>
      <mesh position={[centerX, 1.5, 0]}>
        <boxGeometry args={[1, 3, 0.16]} />
        <meshStandardMaterial
          color="#24150f"
          roughness={0.42}
          metalness={0.12}
        />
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
            <mesh
              key={y}
              position={[handleX, 1.5 + y, face * 0.15]}
            >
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

function ArchiveEntryDoor() {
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

export default function ArchiveHall() {
  const bookshelfPositions: [number, number, number][] = [
    [-5.7, 0, -3],
    [-5.7, 0, 1],
    [-5.7, 0, 5],
    [5.7, 0, -3],
    [5.7, 0, 1],
    [5.7, 0, 5],
  ];

  const columns: [number, number, number][] = [
    [-3.8, 0, -4],
    [3.8, 0, -4],
    [-3.8, 0, 4],
    [3.8, 0, 4],
  ];

  return (
    <group>
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <boxGeometry args={[14, 0.3, 18]} />
        <meshStandardMaterial color="#34251d" roughness={0.8} />
      </mesh>

      <mesh position={[0, 5, 0]}>
        <boxGeometry args={[14, 0.3, 18]} />
        <meshStandardMaterial color="#80644d" roughness={0.9} />
      </mesh>

      <mesh position={[-7, 2.5, 0]}>
        <boxGeometry args={[0.3, 5, 18]} />
        <meshStandardMaterial color="#493326" roughness={0.85} />
      </mesh>

      <mesh position={[7, 2.5, 0]}>
        <boxGeometry args={[0.3, 5, 18]} />
        <meshStandardMaterial color="#493326" roughness={0.85} />
      </mesh>

      <mesh position={[0, 2.5, -9]}>
        <boxGeometry args={[14, 5, 0.3]} />
        <meshStandardMaterial color="#493326" roughness={0.85} />
      </mesh>

      <mesh position={[-4, 2.5, 9]}>
        <boxGeometry args={[6, 5, 0.3]} />
        <meshStandardMaterial color="#493326" roughness={0.85} />
      </mesh>

      <mesh position={[4, 2.5, 9]}>
        <boxGeometry args={[6, 5, 0.3]} />
        <meshStandardMaterial color="#493326" roughness={0.85} />
      </mesh>

      <mesh position={[0, 4, 9]}>
        <boxGeometry args={[2, 2, 0.3]} />
        <meshStandardMaterial color="#493326" roughness={0.85} />
      </mesh>

      <ArchiveEntryDoor />

      <mesh position={[0, 0.025, 0]}>
        <boxGeometry args={[5, 0.05, 12]} />
        <meshStandardMaterial color="#4b2024" roughness={0.9} />
      </mesh>

      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[4.7, 0.02, 11.7]} />
        <meshStandardMaterial color="#6a3030" roughness={0.9} />
      </mesh>

      <ArchiveDesk />
      <ArchiveDeskInteraction />

      {bookshelfPositions.map((position, index) => (
        <Bookshelf key={index} position={position} />
      ))}

      {columns.map((position, index) => (
        <ArchiveColumn key={index} position={position} />
      ))}

      <ambientLight intensity={0.5} />

      <pointLight
        position={[0, 4.2, 0]}
        intensity={35}
        color="#ffca8a"
        distance={15}
      />

      <pointLight
        position={[-5, 3.5, 0]}
        intensity={15}
        color="#ffbd78"
        distance={8}
      />

      <pointLight
        position={[5, 3.5, 0]}
        intensity={15}
        color="#ffbd78"
        distance={8}
      />

      <group position={[0, 4.75, 0]}>
        <mesh>
          <cylinderGeometry args={[0.8, 0.8, 0.12, 32]} />
          <meshStandardMaterial
            color="#a17a4f"
            metalness={0.8}
            roughness={0.3}
          />
        </mesh>

        <pointLight intensity={12} color="#ffe0a8" distance={8} />
      </group>
    </group>
  );
}
