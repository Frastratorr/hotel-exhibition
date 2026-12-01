
import { CORRIDOR_CONFIG } from "./corridor.config";

export default function CorridorStructure() {
  const { width, length, wallHeight, ceilingHeight } =
    CORRIDOR_CONFIG.dimensions;

  return (
    <group>
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[width, 0.2, length]} />
        <meshStandardMaterial
          color={CORRIDOR_CONFIG.materials.floor}
          roughness={0.75}
        />
      </mesh>

      <mesh position={[0, ceilingHeight - 0.1, 0]}>
        <boxGeometry args={[width, 0.2, length]} />
        <meshStandardMaterial
          color={CORRIDOR_CONFIG.materials.ceiling}
          roughness={0.9}
          side={2}
        />
      </mesh>

      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * width / 2, wallHeight / 2, 0]}
        >
          <boxGeometry args={[0.2, wallHeight, length]} />
          <meshStandardMaterial
            color={CORRIDOR_CONFIG.materials.walls}
            roughness={0.9}
          />
        </mesh>
      ))}

      <mesh position={[0, wallHeight / 2, -length / 2 + 0.1]}>
        <boxGeometry args={[width, wallHeight, 0.2]} />
        <meshStandardMaterial
          color="#493326"
          roughness={0.85}
        />
      </mesh>
    </group>
  );
}
