
"use client";

function ArchiveBook({
  position,
  rotation = 0,
  color,
  width = 0.32,
}: {
  position: [number, number, number];
  rotation?: number;
  color: string;
  width?: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh>
        <boxGeometry args={[width, 0.07, 0.42]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.039, 0]}>
        <boxGeometry args={[width * 0.88, 0.008, 0.34]} />
        <meshStandardMaterial color="#c6a879" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0, 0.19]}>
        <boxGeometry args={[width * 0.9, 0.075, 0.025]} />
        <meshStandardMaterial color="#b18b56" roughness={0.7} />
      </mesh>
    </group>
  );
}

function DeskDrawer({
  position,
}: {
  position: [number, number, number];
}) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[1.8, 0.32, 0.65]} />
        <meshStandardMaterial color="#39251a" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0, 0.34]}>
        <boxGeometry args={[1.65, 0.23, 0.035]} />
        <meshStandardMaterial color="#60412b" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0, 0.38]}>
        <boxGeometry args={[0.16, 0.055, 0.035]} />
        <meshStandardMaterial
          color="#c19a5c"
          metalness={0.8}
          roughness={0.25}
        />
      </mesh>
    </group>
  );
}

export default function ArchiveDesk() {
  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 1.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 0.18, 1.65]} />
        <meshStandardMaterial
          color="#513522"
          roughness={0.48}
          metalness={0.08}
        />
      </mesh>

      <mesh position={[0, 1.22, 0]} castShadow>
        <boxGeometry args={[2.72, 0.035, 1.57]} />
        <meshStandardMaterial
          color="#704a30"
          roughness={0.4}
        />
      </mesh>

      {[-1.12, 1.12].map((x) =>
        [-0.58, 0.58].map((z) => (
          <mesh
            key={`${x}-${z}`}
            position={[x, 0.54, z]}
            castShadow
          >
            <boxGeometry args={[0.16, 1.08, 0.16]} />
            <meshStandardMaterial
              color="#302016"
              roughness={0.65}
            />
          </mesh>
        ))
      )}

      <mesh position={[0, 0.08, 0]} castShadow>
        <boxGeometry args={[2.35, 0.12, 1.2]} />
        <meshStandardMaterial color="#39251a" roughness={0.7} />
      </mesh>

      <DeskDrawer position={[0, 0.82, -0.15]} />

      <ArchiveBook
        position={[-0.72, 1.27, -0.28]}
        rotation={0.12}
        color="#56302a"
        width={0.38}
      />

      <ArchiveBook
        position={[-0.69, 1.35, -0.28]}
        rotation={0.08}
        color="#34453b"
        width={0.4}
      />

      <ArchiveBook
        position={[-0.65, 1.43, -0.28]}
        rotation={0.04}
        color="#80603a"
        width={0.36}
      />

      <group position={[0.55, 1.26, 0.2]} rotation={[-0.12, -0.2, 0]}>
        <mesh>
          <boxGeometry args={[0.72, 0.025, 0.52]} />
          <meshStandardMaterial color="#d0bd9b" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.015, 0]}>
          <boxGeometry args={[0.65, 0.006, 0.44]} />
          <meshStandardMaterial color="#8c7458" roughness={1} />
        </mesh>
      </group>

      <group position={[0.92, 1.3, -0.42]}>
        <mesh>
          <cylinderGeometry args={[0.09, 0.11, 0.12, 16]} />
          <meshStandardMaterial color="#a17a4f" metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.035, 0.045, 0.12, 12]} />
          <meshStandardMaterial color="#d2b078" metalness={0.65} />
        </mesh>
      </group>

      <pointLight
        position={[0, 2.2, 0]}
        intensity={1.5}
        color="#ffca8a"
        distance={4}
      />
    </group>
  );
}
