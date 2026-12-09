
"use client";

import ArchiveDesk from "./desk/ArchiveDesk";
import ArchiveDeskInteraction from "./desk/ArchiveDeskInteraction";
import ArchiveEntryDoor from "./ArchiveEntryDoor";
import ArchiveSceneDoor from "./ArchiveSceneDoor";
import type { RegisteredScene } from "../scene-system/SceneRegistry";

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

type Props = {
  selectedScene: RegisteredScene | null;
};

export default function ArchiveHall({ selectedScene }: Props) {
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

      <mesh position={[-4.1, 2.5, -9]}>
        <boxGeometry args={[5.8, 5, 0.3]} />
        <meshStandardMaterial color="#493326" roughness={0.85} />
      </mesh>

      <mesh position={[4.1, 2.5, -9]}>
        <boxGeometry args={[5.8, 5, 0.3]} />
        <meshStandardMaterial color="#493326" roughness={0.85} />
      </mesh>

      <mesh position={[0, 4.05, -9]}>
        <boxGeometry args={[2.4, 1.7, 0.3]} />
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

      <mesh position={[0, 4.15, 9]}>
        <boxGeometry args={[2, 1.7, 0.3]} />
        <meshStandardMaterial color="#493326" roughness={0.85} />
      </mesh>

      <ArchiveEntryDoor />
      <ArchiveSceneDoor selectedScene={selectedScene} />

      <mesh position={[0, 0.025, 0]}>
        <boxGeometry args={[5, 0.05, 12]} />
        <meshStandardMaterial color="#4b2024" roughness={0.9} />
      </mesh>

      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[4.7, 0.02, 11.7]} />
        <meshStandardMaterial color="#6a3030" roughness={0.9} />
      </mesh>

      <ArchiveDesk selectedScene={selectedScene} />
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
